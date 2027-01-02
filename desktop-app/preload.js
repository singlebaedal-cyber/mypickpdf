const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("pdfpickDesktop", {
  getLicenseStatus: () => ipcRenderer.invoke("license:status"),
  activateLicense: (key) => ipcRenderer.invoke("license:activate", key),
  startTrial: () => ipcRenderer.invoke("license:trial"),
});
