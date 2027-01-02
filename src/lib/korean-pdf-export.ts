import { jsPDF } from "jspdf";

export interface PdfTableRow {
  label: string;
  value: string;
}

export interface KoreanDocumentPdfOptions {
  title: string;
  subtitle?: string;
  rows: PdfTableRow[];
  bodyParagraphs: string[];
  dateText: string;
  signerLeft?: string;
  signerRight?: string;
  stampDataUrl?: string | null;
  filename: string;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const result: string[] = [];
  const paragraphs = text.split("\n");

  for (const para of paragraphs) {
    if (!para.trim()) {
      result.push("");
      continue;
    }
    let line = "";
    for (const ch of Array.from(para)) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        result.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) result.push(line);
  }
  return result;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Strips near-white background from an uploaded stamp photo so it blends cleanly onto A4 PDFs.
 */
export async function stripStampWhiteBg(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await loadImage(dataUrl);
  const maxDim = 400;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 200) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 200) * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return dataUrl;

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    if (minC >= 225 && maxC - minC < 26) {
      d[i + 3] = 0;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL("image/png");
}

/**
 * Renders a crisp, multi-page-safe Korean A4 formal document onto high-DPI Canvas
 * and saves it via jsPDF with 100% Hangul fidelity and zero external server calls.
 */
export async function exportKoreanDocumentPdf(opts: KoreanDocumentPdfOptions): Promise<void> {
  const PAGE_W = 1240; // A4 @ 150 DPI
  const PAGE_H = 1754;
  const MARGIN_X = 96;
  const MARGIN_TOP = 100;
  const MARGIN_BOTTOM = 100;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const FONT_FAMILY = `"Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", "NanumGothic", sans-serif`;

  const pages: HTMLCanvasElement[] = [];

  const createPage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    // Subtle outer border frame
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, PAGE_W - 112, PAGE_H - 112);

    pages.push(canvas);
    return { canvas, ctx };
  };

  let { ctx } = createPage();
  let y = MARGIN_TOP + 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > PAGE_H - MARGIN_BOTTOM) {
      const next = createPage();
      ctx = next.ctx;
      y = MARGIN_TOP;
    }
  };

  // Document Title
  ctx.fillStyle = "#0f172a";
  ctx.font = `900 44px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(opts.title, PAGE_W / 2, y);
  y += 62;

  if (opts.subtitle) {
    ctx.fillStyle = "#475569";
    ctx.font = `600 20px ${FONT_FAMILY}`;
    ctx.fillText(opts.subtitle, PAGE_W / 2, y);
    y += 38;
  }

  // Title Divider
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, y);
  ctx.lineTo(PAGE_W - MARGIN_X, y);
  ctx.stroke();
  y += 32;

  // Structured Key-Value Table
  ctx.textAlign = "left";
  const labelW = 280;
  const valW = CONTENT_W - labelW;

  for (const row of opts.rows) {
    ctx.font = `500 22px ${FONT_FAMILY}`;
    const valLines = wrapTextLines(ctx, row.value || "-", valW - 32);
    const rowH = Math.max(54, valLines.length * 32 + 22);
    ensureSpace(rowH + 6);

    // Label cell background
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(MARGIN_X, y, labelW, rowH);

    // Borders
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(MARGIN_X, y, labelW, rowH);
    ctx.strokeRect(MARGIN_X + labelW, y, valW, rowH);

    // Label text
    ctx.fillStyle = "#0f172a";
    ctx.font = `800 21px ${FONT_FAMILY}`;
    ctx.fillText(row.label, MARGIN_X + 16, y + 16);

    // Value text
    ctx.fillStyle = "#1e293b";
    ctx.font = `500 21px ${FONT_FAMILY}`;
    valLines.forEach((ln, idx) => {
      ctx.fillText(ln, MARGIN_X + labelW + 16, y + 16 + idx * 32);
    });

    y += rowH;
  }

  y += 36;

  // Body Clauses / Paragraphs
  ctx.textAlign = "left";
  for (const paragraph of opts.bodyParagraphs) {
    const isHeading = paragraph.startsWith("■ ") || /^제\d+조/.test(paragraph);
    ctx.font = isHeading ? `800 23px ${FONT_FAMILY}` : `500 21px ${FONT_FAMILY}`;
    const lines = wrapTextLines(ctx, paragraph, CONTENT_W);
    const blockH = lines.length * 34 + (isHeading ? 14 : 10);
    ensureSpace(blockH);

    ctx.fillStyle = isHeading ? "#0f172a" : "#334155";
    for (const ln of lines) {
      ctx.fillText(ln, MARGIN_X, y);
      y += 34;
    }
    y += isHeading ? 8 : 10;
  }

  // Date & Signature Block
  ensureSpace(240);
  y += 28;
  ctx.fillStyle = "#0f172a";
  ctx.font = `700 24px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.fillText(opts.dateText, PAGE_W / 2, y);
  y += 66;

  ctx.textAlign = "left";
  ctx.font = `700 22px ${FONT_FAMILY}`;
  if (opts.signerLeft) {
    ctx.fillText(opts.signerLeft, MARGIN_X + 20, y);
  }
  if (opts.signerRight) {
    ctx.fillText(opts.signerRight, PAGE_W / 2 + 20, y);
  }

  // Optional transparent stamp image near right signer "(인)"
  if (opts.stampDataUrl) {
    try {
      const stampImg = await loadImage(opts.stampDataUrl);
      const stampSize = 96;
      const sx = PAGE_W - MARGIN_X - stampSize - 24;
      const sy = y - 30;
      ctx.drawImage(stampImg, sx, sy, stampSize, stampSize);
    } catch {
      // Ignore invalid stamp image
    }
  }

  // Footer page numbering & discreet generator note
  pages.forEach((canvas, index) => {
    const pCtx = canvas.getContext("2d")!;
    pCtx.fillStyle = "#94a3b8";
    pCtx.font = `500 16px ${FONT_FAMILY}`;
    pCtx.textAlign = "center";
    pCtx.fillText(
      `- ${index + 1} / ${pages.length} -   (pdfpick.kr 로컬 브라우저 생성 · 서버 저장 0%)`,
      PAGE_W / 2,
      PAGE_H - 76
    );
  });

  // Pack pages into A4 PDF
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL("image/jpeg", 0.92);
    pdf.addImage(imgData, "JPEG", 0, 0, 210, 297);
  });

  const safeName = opts.filename.endsWith(".pdf") ? opts.filename : `${opts.filename}.pdf`;
  pdf.save(safeName);
}
