/**
 * 100% Client-Side PDF Security & Organization Engine
 * - Powered by @cantoo/pdf-lib (MIT License, Commercial-Safe, AES-256 Encryption/Decryption)
 * - Zero server uploads: passwords and confidential PDFs never leave the user's browser!
 */

export interface ProtectPdfOptions {
  userPassword: string;
  ownerPassword?: string;
  allowPrinting?: boolean;
  allowCopying?: boolean;
  allowModifying?: boolean;
}

/**
 * 1. PDF 비밀번호 잠금 (AES-256 Encryption)
 */
export async function protectPdfWithPassword(
  file: File,
  options: ProtectPdfOptions,
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  if (!options.userPassword && !options.ownerPassword) {
    throw new Error("설정할 비밀번호를 입력해 주세요.");
  }

  if (onProgress) onProgress(20);
  const { PDFDocument } = await import("@cantoo/pdf-lib");
  const arrayBuffer = await file.arrayBuffer();

  if (onProgress) onProgress(45);
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

  if (onProgress) onProgress(70);
  const userPassword = options.userPassword || "";
  const ownerPassword =
    options.ownerPassword ||
    (userPassword ? `${userPassword}_owner_${Date.now()}` : `owner_${Date.now()}`);

  pdfDoc.encrypt({
    userPassword,
    ownerPassword,
    algorithm: "AES-256",
    permissions: {
      printing: options.allowPrinting === false ? false : "highResolution",
      modifying: options.allowModifying === true,
      copying: options.allowCopying === true,
      annotating: options.allowModifying === true,
      fillingForms: true,
      contentAccessibility: true,
      documentAssembly: options.allowModifying === true,
    },
  });

  if (onProgress) onProgress(90);
  // Save without object streams for broadest Adobe/Chrome/Edge/macOS Preview AES-256 compatibility
  const encryptedBytes = await pdfDoc.save({ useObjectStreams: false });
  if (onProgress) onProgress(100);
  return new Uint8Array(encryptedBytes);
}

/**
 * 2. PDF 비밀번호 및 인쇄/복사 제한 해제 (Decrypt & Strip Restrictions)
 */
export async function unlockPdfWithPassword(
  file: File,
  password: string,
  onProgress?: (progress: number) => void
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (onProgress) onProgress(20);
  const { PDFDocument } = await import("@cantoo/pdf-lib");
  const arrayBuffer = await file.arrayBuffer();

  if (onProgress) onProgress(50);
  let sourceDoc: any;
  try {
    sourceDoc = await PDFDocument.load(arrayBuffer, {
      password: password || undefined,
      ignoreEncryption: false,
    });
  } catch (err: any) {
    const msg = String(err?.message || err || "").toLowerCase();
    if (msg.includes("password") || msg.includes("encrypted") || msg.includes("decrypt")) {
      throw new Error(
        password
          ? "비밀번호가 올바르지 않습니다. 대소문자를 확인한 뒤 다시 입력해 주세요."
          : "열기 암호가 설정된 PDF입니다. 문서 비밀번호를 입력해 주세요."
      );
    }
    throw new Error("PDF 파일을 해독할 수 없습니다. 암호 또는 파일 손상 여부를 확인해 주세요.");
  }

  if (onProgress) onProgress(75);
  // Copy all pages into a brand-new clean unencrypted PDFDocument to guarantee 100% restriction removal
  const cleanDoc = await PDFDocument.create();
  const indices = sourceDoc.getPageIndices();
  const copiedPages = await cleanDoc.copyPages(sourceDoc, indices);
  copiedPages.forEach((p: any) => cleanDoc.addPage(p));

  const title = sourceDoc.getTitle();
  if (title) cleanDoc.setTitle(title);
  cleanDoc.setProducer("pdfpick.kr Local Decryption Engine");

  if (onProgress) onProgress(92);
  const unlockedBytes = await cleanDoc.save({ useObjectStreams: true });
  if (onProgress) onProgress(100);

  return {
    bytes: new Uint8Array(unlockedBytes),
    pageCount: indices.length,
  };
}

/**
 * 3. PDF 페이지 정리 (순서 재배치 · 삭제 · 복제 · 개별 회전 일괄 적용)
 */
export interface OrganizePageSpec {
  sourcePageIndex: number; // 0-based index in original PDF
  rotationDelta: number; // 0 | 90 | 180 | 270
}

export async function organizePdfPages(
  file: File,
  specs: OrganizePageSpec[],
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  if (specs.length === 0) {
    throw new Error("최소 1개 이상의 페이지가 남아 있어야 합니다.");
  }

  if (onProgress) onProgress(20);
  const { PDFDocument, degrees } = await import("pdf-lib");
  const { safeLoadPdfDoc } = await import("./pdf-utils");

  const arrayBuffer = await file.arrayBuffer();
  const sourcePdf = await safeLoadPdfDoc(arrayBuffer);
  const outPdf = await PDFDocument.create();

  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    const [copiedPage] = await outPdf.copyPages(sourcePdf, [spec.sourcePageIndex]);
    if (spec.rotationDelta && spec.rotationDelta % 360 !== 0) {
      const currentRot = copiedPage.getRotation().angle || 0;
      const nextRot = (((currentRot + spec.rotationDelta) % 360) + 360) % 360;
      copiedPage.setRotation(degrees(nextRot));
    }
    outPdf.addPage(copiedPage);

    if (onProgress) {
      onProgress(20 + Math.round(((i + 1) / specs.length) * 70));
    }
  }

  const resultBytes = await outPdf.save({ useObjectStreams: true });
  if (onProgress) onProgress(100);
  return new Uint8Array(resultBytes);
}

/**
 * 4. PDF 여백 자르기 / 영역 크롭 (100% 무손실 벡터 CropBox + MediaBox 적용)
 */
export interface CropPdfOptions {
  topPct: number; // 0..45 (% cropped from top)
  bottomPct: number; // 0..45 (% cropped from bottom)
  leftPct: number; // 0..45 (% cropped from left)
  rightPct: number; // 0..45 (% cropped from right)
  applyTo: "all" | "current";
  pageIndex?: number; // 0-based when applyTo === "current"
}

export async function cropPdfPages(
  file: File,
  options: CropPdfOptions,
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  if (onProgress) onProgress(20);
  const { safeLoadPdfDoc } = await import("./pdf-utils");
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await safeLoadPdfDoc(arrayBuffer);
  const pages = pdfDoc.getPages();

  const clamp = (v: number) => Math.max(0, Math.min(48, v));
  const top = clamp(options.topPct) / 100;
  const bottom = clamp(options.bottomPct) / 100;
  const left = clamp(options.leftPct) / 100;
  const right = clamp(options.rightPct) / 100;

  if (left + right >= 0.95 || top + bottom >= 0.95) {
    throw new Error("자르기 영역이 너무 큽니다. 최소 5% 이상의 콘텐츠 영역을 남겨 주세요.");
  }

  for (let i = 0; i < pages.length; i++) {
    if (options.applyTo === "current" && i !== (options.pageIndex ?? 0)) continue;

    const page = pages[i];
    const box = page.getCropBox() || page.getMediaBox();
    const newX = box.x + box.width * left;
    const newY = box.y + box.height * bottom;
    const newW = Math.max(10, box.width * (1 - left - right));
    const newH = Math.max(10, box.height * (1 - top - bottom));

    page.setCropBox(newX, newY, newW, newH);
    page.setMediaBox(newX, newY, newW, newH);

    if (onProgress) {
      onProgress(20 + Math.round(((i + 1) / pages.length) * 70));
    }
  }

  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  if (onProgress) onProgress(100);
  return new Uint8Array(outBytes);
}

/**
 * 5. PDF 메타데이터 조회 및 수정 / 블라인드 제출용 개인정보 완전 삭제
 */
export interface PdfMetadataFields {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  pageCount: number;
}

export async function inspectPdfMetadata(file: File): Promise<PdfMetadataFields> {
  const { safeLoadPdfDoc } = await import("./pdf-utils");
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await safeLoadPdfDoc(arrayBuffer);
  return {
    title: pdfDoc.getTitle() || "",
    author: pdfDoc.getAuthor() || "",
    subject: pdfDoc.getSubject() || "",
    keywords: pdfDoc.getKeywords() || "",
    creator: pdfDoc.getCreator() || "",
    producer: pdfDoc.getProducer() || "",
    pageCount: pdfDoc.getPageCount(),
  };
}

export async function updatePdfMetadata(
  file: File,
  fields: Omit<PdfMetadataFields, "pageCount">,
  options: { stripAll?: boolean } = {},
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  if (onProgress) onProgress(25);
  const { safeLoadPdfDoc } = await import("./pdf-utils");
  const { PDFName } = await import("pdf-lib");
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await safeLoadPdfDoc(arrayBuffer);

  if (onProgress) onProgress(60);
  if (options.stripAll) {
    pdfDoc.setTitle("");
    pdfDoc.setAuthor("");
    pdfDoc.setSubject("");
    pdfDoc.setKeywords([]);
    pdfDoc.setCreator("");
    pdfDoc.setProducer("");
    try {
      pdfDoc.catalog.delete(PDFName.of("Metadata"));
    } catch {
      // ignore if not present
    }
  } else {
    pdfDoc.setTitle(fields.title || "");
    pdfDoc.setAuthor(fields.author || "");
    pdfDoc.setSubject(fields.subject || "");
    const kwList = (fields.keywords || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    pdfDoc.setKeywords(kwList);
    pdfDoc.setCreator(fields.creator || "");
    pdfDoc.setProducer(fields.producer || "");
    pdfDoc.setModificationDate(new Date());
  }

  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  if (onProgress) onProgress(100);
  return new Uint8Array(outBytes);
}

/**
 * 6. PDF 평탄화 (Flatten PDF)
 * - form-only: AcroForm 입력 양식만 벡터로 고정 (글자 선명도·검색 100% 유지)
 * - full-raster: 모든 페이지를 2x 고해상도 이미지로 완전 평탄화 (가리기 해제·편집·양식 조작 100% 원천 차단)
 */
export async function flattenPdfDocument(
  file: File,
  mode: "form-only" | "full-raster",
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();

  if (mode === "form-only") {
    if (onProgress) onProgress(25);
    const { safeLoadPdfDoc } = await import("./pdf-utils");
    const pdfDoc = await safeLoadPdfDoc(arrayBuffer);
    if (onProgress) onProgress(60);
    try {
      const form = pdfDoc.getForm();
      form.flatten();
    } catch {
      // Document may not contain AcroForm fields; still save cleanly
    }
    const outBytes = await pdfDoc.save({ useObjectStreams: true });
    if (onProgress) onProgress(100);
    return new Uint8Array(outBytes);
  }

  // Full immutable raster flatten (2x Retina quality)
  if (onProgress) onProgress(10);
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "p", unit: "pt" });
  doc.deletePage(1);

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const scale = 2.0;
    const vp = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext("2d", { alpha: false });
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const imgData = canvas.toDataURL("image/jpeg", 0.92);
      const ptW = vp.width / scale;
      const ptH = vp.height / scale;
      doc.addPage([ptW, ptH], ptW > ptH ? "l" : "p");
      doc.addImage(imgData, "JPEG", 0, 0, ptW, ptH, undefined, "FAST");
    }
    if (onProgress) {
      onProgress(10 + Math.round((i / numPages) * 85));
    }
  }

  const out = new Uint8Array(doc.output("arraybuffer"));
  if (onProgress) onProgress(100);
  return out;
}

/**
 * 7. PDF 전자서명 · 투명 도장 날인 엔진 (Sign PDF)
 */
export interface SignaturePlacement {
  id: string;
  pageIndex: number; // 0-based
  xPct: number; // 0..1 left ratio
  yPct: number; // 0..1 top ratio
  widthPct: number; // 0..1 width ratio
  heightPct: number; // 0..1 height ratio
  dataUrl: string; // transparent PNG dataUrl
}

export async function applySignaturesToPdf(
  file: File,
  placements: SignaturePlacement[],
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  if (placements.length === 0) {
    throw new Error("문서에 배치된 서명이나 도장이 없습니다.");
  }

  if (onProgress) onProgress(20);
  const { safeLoadPdfDoc } = await import("./pdf-utils");
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await safeLoadPdfDoc(arrayBuffer);
  const pages = pdfDoc.getPages();

  // Cache embedded PNG per unique dataUrl
  const embeddedMap = new Map<string, any>();

  for (let i = 0; i < placements.length; i++) {
    const item = placements[i];
    const page = pages[item.pageIndex];
    if (!page) continue;

    let pngImg = embeddedMap.get(item.dataUrl);
    if (!pngImg) {
      const base64 = item.dataUrl.split(",")[1];
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let b = 0; b < bin.length; b++) bytes[b] = bin.charCodeAt(b);
      pngImg = await pdfDoc.embedPng(bytes);
      embeddedMap.set(item.dataUrl, pngImg);
    }

    const { width: pw, height: ph } = page.getSize();
    const w = item.widthPct * pw;
    const h = item.heightPct * ph;
    const x = item.xPct * pw;
    // PDF y-origin is bottom-left; UI yPct is from top
    const y = ph - (item.yPct * ph) - h;

    page.drawImage(pngImg, { x, y, width: w, height: h });

    if (onProgress) {
      onProgress(20 + Math.round(((i + 1) / placements.length) * 70));
    }
  }

  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  if (onProgress) onProgress(100);
  return new Uint8Array(outBytes);
}


