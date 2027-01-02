const { app, BrowserWindow, ipcMain, session, Menu } = require("electron");
const http = require("http");
const fs = require("fs");
const path = require("path");
const { readLicenseState, saveActivatedLicense, startOfflineTrial } = require("./license");

const WEB_DIST_DIR = path.join(__dirname, "web-dist");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

let localServer = null;
let localPort = 0;
let mainWindow = null;

function startLocalOfflineServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const cleanUrl = (req.url || "/").split("?")[0].split("#")[0];
        let relativePath = decodeURIComponent(cleanUrl);
        if (relativePath === "/") relativePath = "/index.html";

        let targetPath = path.join(WEB_DIST_DIR, relativePath);

        // Next.js static export resolution (/merge-pdf -> /merge-pdf.html or /merge-pdf/index.html)
        if (!fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
          const htmlCandidate = path.join(WEB_DIST_DIR, `${relativePath}.html`);
          const indexCandidate = path.join(WEB_DIST_DIR, relativePath, "index.html");
          if (fs.existsSync(htmlCandidate)) {
            targetPath = htmlCandidate;
          } else if (fs.existsSync(indexCandidate)) {
            targetPath = indexCandidate;
          } else {
            targetPath = path.join(WEB_DIST_DIR, "index.html");
          }
        }

        // Prevent path traversal outside WEB_DIST_DIR
        const resolvedTarget = path.resolve(targetPath);
        const resolvedRoot = path.resolve(WEB_DIST_DIR);
        if (!resolvedTarget.startsWith(resolvedRoot)) {
          res.writeHead(403);
          res.end("Forbidden");
          return;
        }

        const ext = path.extname(resolvedTarget).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        res.writeHead(200, { "Content-Type": contentType });
        fs.createReadStream(resolvedTarget).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end("Offline server error");
      }
    });

    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      localServer = server;
      localPort = addr.port;
      resolve(localPort);
    });
    server.on("error", reject);
  });
}

function enforceStrictAirGapNetworkPolicy() {
  // Block ALL external internet connections (Google Ads, Analytics, external CDNs)
  // so PDFPick Desktop is verifiably 100% air-gapped & zero external telemetry.
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const url = details.url || "";
    const isAllowed =
      url.startsWith(`http://127.0.0.1:${localPort}`) ||
      url.startsWith("file://") ||
      url.startsWith("blob:") ||
      url.startsWith("data:") ||
      url.startsWith("devtools://");

    callback({ cancel: !isAllowed });
  });
}

function createWindow() {
  const userDataDir = app.getPath("userData");
  const licenseState = readLicenseState(userDataDir);

  mainWindow = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 1024,
    minHeight: 700,
    title: "PDFPick Desktop (100% 오프라인 보안판)",
    backgroundColor: "#f8fafc",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  Menu.setApplicationMenu(null);

  if (licenseState.activated && fs.existsSync(path.join(WEB_DIST_DIR, "index.html"))) {
    mainWindow.loadURL(`http://127.0.0.1:${localPort}/`);
  } else {
    mainWindow.loadFile(path.join(__dirname, "license-gate.html"));
  }
}

ipcMain.handle("license:status", () => {
  return readLicenseState(app.getPath("userData"));
});

ipcMain.handle("license:activate", (_event, rawKey) => {
  const result = saveActivatedLicense(app.getPath("userData"), rawKey);
  if (result.valid && mainWindow && fs.existsSync(path.join(WEB_DIST_DIR, "index.html"))) {
    mainWindow.loadURL(`http://127.0.0.1:${localPort}/`);
  }
  return result;
});

ipcMain.handle("license:trial", () => {
  const result = startOfflineTrial(app.getPath("userData"));
  if (result.ok && mainWindow && fs.existsSync(path.join(WEB_DIST_DIR, "index.html"))) {
    mainWindow.loadURL(`http://127.0.0.1:${localPort}/`);
  }
  return result;
});

app.whenReady().then(async () => {
  if (fs.existsSync(WEB_DIST_DIR)) {
    await startLocalOfflineServer();
  }
  enforceStrictAirGapNetworkPolicy();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (localServer) {
    localServer.close();
  }
  if (process.platform !== "darwin") {
    app.quit();
  }
});
