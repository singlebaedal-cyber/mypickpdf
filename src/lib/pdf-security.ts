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

