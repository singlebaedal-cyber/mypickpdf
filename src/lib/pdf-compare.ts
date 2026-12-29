/**
 * 100% Client-Side PDF Comparison Engine (Visual Pixel Diff + Text LCS Diff)
 * - Powered by pdfjs-dist (Apache-2.0) + pdf-lib (MIT)
 * - Zero server uploads: confidential contracts & bid proposals stay 100% in browser memory
 */

export interface TextDiffLine {
  type: "equal" | "added" | "removed";
  text: string;
}

export interface PageCompareResult {
  pageNumber: number;
  hasLeft: boolean;
  hasRight: boolean;
  leftImageUrl: string;
  rightImageUrl: string;
  diffImageUrl: string;
  changePercent: number; // 0..100
  hasVisualChange: boolean;
  textDiff: TextDiffLine[];
  addedLines: number;
  removedLines: number;
}

export interface PdfCompareReport {
  totalPages: number;
  leftPageCount: number;
  rightPageCount: number;
  changedPageCount: number;
  totalAddedLines: number;
  totalRemovedLines: number;
  pages: PageCompareResult[];
}

function extractPageLines(items: any[]): string[] {
  const raw = (items || [])
    .filter((it) => it && typeof it.str === "string" && it.str.length > 0)
    .map((it) => ({
      str: it.str as string,
      x: it.transform ? (it.transform[4] as number) : 0,
      y: it.transform ? (it.transform[5] as number) : 0,
      w: (it.width as number) || 0,
    }));

  if (raw.length === 0) return [];
  raw.sort((a, b) => b.y - a.y || a.x - b.x);

  const lines: { y: number; items: typeof raw }[] = [];
  for (const item of raw) {
    const line = lines.find((l) => Math.abs(l.y - item.y) <= 4.5);
    if (line) line.items.push(item);
    else lines.push({ y: item.y, items: [item] });
  }

  return lines
    .map((line) => {
      line.items.sort((a, b) => a.x - b.x);
      let out = "";
      for (let i = 0; i < line.items.length; i++) {
        const cur = line.items[i];
        if (i > 0) {
          const prev = line.items[i - 1];
          if (cur.x - (prev.x + prev.w) > 2 && !out.endsWith(" ") && !cur.str.startsWith(" ")) {
            out += " ";
          }
        }
        out += cur.str;
      }
      return out.trim();
    })
    .filter((s) => s.length > 0);
}

/**
 * Compute line-by-line LCS diff between two pages
 */
function computeLineDiff(leftLines: string[], rightLines: string[]): TextDiffLine[] {
  const n = leftLines.length;
  const m = rightLines.length;

  // Guard huge pages against O(n*m) memory blowup
  if (n * m > 250000) {
    const rightSet = new Set(rightLines);
    const leftSet = new Set(leftLines);
    const out: TextDiffLine[] = [];
    for (const l of leftLines) {
      out.push({ type: rightSet.has(l) ? "equal" : "removed", text: l });
    }
    for (const r of rightLines) {
      if (!leftSet.has(r)) out.push({ type: "added", text: r });
    }
    return out;
  }

  const dp: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (leftLines[i] === rightLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const result: TextDiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (leftLines[i] === rightLines[j]) {
      result.push({ type: "equal", text: leftLines[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: "removed", text: leftLines[i] });
      i++;
    } else {
      result.push({ type: "added", text: rightLines[j] });
      j++;
    }
  }
  while (i < n) {
    result.push({ type: "removed", text: leftLines[i++] });
  }
  while (j < m) {
    result.push({ type: "added", text: rightLines[j++] });
  }
  return result;
}

async function renderPageToCanvas(
  page: any,
  targetWidth = 760
): Promise<{ canvas: HTMLCanvasElement; dataUrl: string }> {
  const baseVp = page.getViewport({ scale: 1.0 });
  const scale = Math.min(1.6, Math.max(0.8, targetWidth / Math.max(1, baseVp.width)));
  const vp = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(vp.width));
  canvas.height = Math.max(1, Math.round(vp.height));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
  }
  return { canvas, dataUrl: canvas.toDataURL("image/jpeg", 0.85) };
}

function buildVisualDiffCanvas(
  leftCanvas: HTMLCanvasElement | null,
  rightCanvas: HTMLCanvasElement | null
): { diffImageUrl: string; changePercent: number } {
  const w = Math.max(leftCanvas?.width || 0, rightCanvas?.width || 0, 1);
  const h = Math.max(leftCanvas?.height || 0, rightCanvas?.height || 0, 1);

  const normLeft = document.createElement("canvas");
  normLeft.width = w;
  normLeft.height = h;
  const lCtx = normLeft.getContext("2d", { willReadFrequently: true })!;
  lCtx.fillStyle = "#ffffff";
  lCtx.fillRect(0, 0, w, h);
  if (leftCanvas) lCtx.drawImage(leftCanvas, 0, 0);

  const normRight = document.createElement("canvas");
  normRight.width = w;
  normRight.height = h;
  const rCtx = normRight.getContext("2d", { willReadFrequently: true })!;
  rCtx.fillStyle = "#ffffff";
  rCtx.fillRect(0, 0, w, h);
  if (rightCanvas) rCtx.drawImage(rightCanvas, 0, 0);

  const lData = lCtx.getImageData(0, 0, w, h).data;
  const rData = rCtx.getImageData(0, 0, w, h).data;

  const diffCanvas = document.createElement("canvas");
  diffCanvas.width = w;
  diffCanvas.height = h;
  const dCtx = diffCanvas.getContext("2d")!;
  const outImg = dCtx.createImageData(w, h);
  const oData = outImg.data;

  let diffPixels = 0;
  const totalPixels = w * h;
  const threshold = 28;

  for (let i = 0; i < lData.length; i += 4) {
    const dr = Math.abs(lData[i] - rData[i]);
    const dg = Math.abs(lData[i + 1] - rData[i + 1]);
    const db = Math.abs(lData[i + 2] - rData[i + 2]);

    if (dr + dg + db > threshold * 3) {
      diffPixels++;
      // Distinct red/magenta highlight for changed pixels
      const rDark = (rData[i] + rData[i + 1] + rData[i + 2]) / 3;
      const lDark = (lData[i] + lData[i + 1] + lData[i + 2]) / 3;
      if (rDark < lDark) {
        // Added/new ink in revised doc -> crisp red
        oData[i] = 225;
        oData[i + 1] = 29;
        oData[i + 2] = 72;
        oData[i + 3] = 255;
      } else {
        // Removed ink from original doc -> soft amber/blue tint
        oData[i] = 37;
        oData[i + 1] = 99;
        oData[i + 2] = 235;
        oData[i + 3] = 255;
      }
    } else {
      // Softened grayscale background of unchanged content for high contrast against highlights
      const gray = Math.round(0.299 * rData[i] + 0.587 * rData[i + 1] + 0.114 * rData[i + 2]);
      const faded = Math.min(255, Math.round(gray * 0.55 + 255 * 0.45));
      oData[i] = faded;
      oData[i + 1] = faded;
      oData[i + 2] = faded;
      oData[i + 3] = 255;
    }
  }

  dCtx.putImageData(outImg, 0, 0);
  const pct = Math.min(100, Math.round((diffPixels / Math.max(1, totalPixels)) * 10000) / 100);
  return { diffImageUrl: diffCanvas.toDataURL("image/jpeg", 0.88), changePercent: pct };
}

export async function compareTwoPdfs(
  leftFile: File,
  rightFile: File,
  onProgress?: (progress: number, message: string) => void
): Promise<PdfCompareReport> {
  if (onProgress) onProgress(5, "두 PDF 문서를 불러오는 중...");
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

  const [leftBuf, rightBuf] = await Promise.all([leftFile.arrayBuffer(), rightFile.arrayBuffer()]);
  const [leftPdf, rightPdf] = await Promise.all([
    pdfjsLib.getDocument({ data: leftBuf }).promise,
    pdfjsLib.getDocument({ data: rightBuf }).promise,
  ]);

  const leftPageCount = leftPdf.numPages;
  const rightPageCount = rightPdf.numPages;
  const totalPages = Math.min(Math.max(leftPageCount, rightPageCount), 40);

  const pages: PageCompareResult[] = [];
  let changedPageCount = 0;
  let totalAddedLines = 0;
  let totalRemovedLines = 0;

  for (let p = 1; p <= totalPages; p++) {
    if (onProgress) {
      onProgress(
        Math.round(10 + ((p - 1) / totalPages) * 85),
        `페이지 ${p} / ${totalPages} 시각적 픽셀 및 텍스트 정밀 비교 중...`
      );
    }

    const hasLeft = p <= leftPageCount;
    const hasRight = p <= rightPageCount;

    const leftPage = hasLeft ? await leftPdf.getPage(p) : null;
    const rightPage = hasRight ? await rightPdf.getPage(p) : null;

    const [leftRendered, rightRendered, leftTc, rightTc] = await Promise.all([
      leftPage ? renderPageToCanvas(leftPage) : Promise.resolve(null),
      rightPage ? renderPageToCanvas(rightPage) : Promise.resolve(null),
      leftPage ? leftPage.getTextContent() : Promise.resolve({ items: [] }),
      rightPage ? rightPage.getTextContent() : Promise.resolve({ items: [] }),
    ]);

    const { diffImageUrl, changePercent } = buildVisualDiffCanvas(
      leftRendered?.canvas || null,
      rightRendered?.canvas || null
    );

    const leftLines = extractPageLines(leftTc.items);
    const rightLines = extractPageLines(rightTc.items);
    const textDiff = computeLineDiff(leftLines, rightLines);
    const addedLines = textDiff.filter((d) => d.type === "added").length;
    const removedLines = textDiff.filter((d) => d.type === "removed").length;
    const hasVisualChange = changePercent >= 0.05 || addedLines > 0 || removedLines > 0 || !hasLeft || !hasRight;

    if (hasVisualChange) changedPageCount++;
    totalAddedLines += addedLines;
    totalRemovedLines += removedLines;

    pages.push({
      pageNumber: p,
      hasLeft,
      hasRight,
      leftImageUrl: leftRendered?.dataUrl || "",
      rightImageUrl: rightRendered?.dataUrl || "",
      diffImageUrl,
      changePercent,
      hasVisualChange,
      textDiff,
      addedLines,
      removedLines,
    });
  }

  if (onProgress) onProgress(100, "PDF 비교 분석 완료!");

  return {
    totalPages,
    leftPageCount,
    rightPageCount,
    changedPageCount,
    totalAddedLines,
    totalRemovedLines,
    pages,
  };
}

/**
 * Export visual diff report as a multi-page PDF (Landscape A4 showing highlighted diff pages)
 */
export async function exportCompareReportPdf(report: PdfCompareReport): Promise<Uint8Array> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  const targetPages = report.pages.filter((p) => p.hasVisualChange);
  const pagesToExport = targetPages.length > 0 ? targetPages : report.pages;

  for (let i = 0; i < pagesToExport.length; i++) {
    if (i > 0) doc.addPage("a4", "p");
    const page = pagesToExport[i];
    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();
    if (page.diffImageUrl) {
      doc.addImage(page.diffImageUrl, "JPEG", 8, 12, pw - 16, ph - 24);
    }
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
