/**
 * 100% Client-Side PDF Image Extraction & Batch Image Compression/Conversion Engine
 * - Apache-2.0 (pdfjs-dist) + MIT (jszip) + Native HTML5 Canvas API
 * - Zero server uploads: all photos and documents stay strictly in browser memory
 */

export interface ExtractedPdfImage {
  id: string;
  pageNumber: number;
  indexOnPage: number;
  width: number;
  height: number;
  sizeBytes: number;
  dataUrl: string;
  blob: Blob;
  filename: string;
}

function getObjAsync(objs: any, name: string): Promise<any> {
  return new Promise((resolve) => {
    try {
      if (objs.has && objs.has(name)) {
        resolve(objs.get(name));
        return;
      }
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      }, 1500);
      objs.get(name, (val: any) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      });
    } catch {
      resolve(null);
    }
  });
}

async function pdfImageObjToBlob(imgObj: any): Promise<{ blob: Blob; dataUrl: string; width: number; height: number } | null> {
  if (!imgObj) return null;

  // Case 1: ImageBitmap (modern PDF.js builds)
  if (typeof ImageBitmap !== "undefined" && imgObj.bitmap instanceof ImageBitmap) {
    const w = imgObj.bitmap.width;
    const h = imgObj.bitmap.height;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(imgObj.bitmap, 0, 0);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    if (!blob) return null;
    return { blob, dataUrl: canvas.toDataURL("image/png"), width: w, height: h };
  }

  // Case 2: Raw pixel buffer (imgObj.data + width + height + kind)
  const w = imgObj.width || 0;
  const h = imgObj.height || 0;
  const data = imgObj.data;
  if (!w || !h || !data) return null;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const imgData = ctx.createImageData(w, h);
  const dst = imgData.data;
  const pixelCount = w * h;

  if (data.length === pixelCount * 4) {
    // RGBA
    dst.set(data);
  } else if (data.length === pixelCount * 3) {
    // RGB
    for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
      dst[j] = data[i];
      dst[j + 1] = data[i + 1];
      dst[j + 2] = data[i + 2];
      dst[j + 3] = 255;
    }
  } else if (data.length === pixelCount) {
    // Grayscale 8-bit
    for (let i = 0, j = 0; i < data.length; i++, j += 4) {
      const v = data[i];
      dst[j] = v;
      dst[j + 1] = v;
      dst[j + 2] = v;
      dst[j + 3] = 255;
    }
  } else {
    // 1-bit monochrome mask fallback
    const rowBytes = Math.ceil(w / 8);
    if (data.length >= rowBytes * h) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const byte = data[y * rowBytes + (x >> 3)];
          const bit = (byte >> (7 - (x & 7))) & 1;
          const v = bit ? 255 : 0;
          const j = (y * w + x) * 4;
          dst[j] = v;
          dst[j + 1] = v;
          dst[j + 2] = v;
          dst[j + 3] = 255;
        }
      }
    } else {
      return null;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) return null;
  return { blob, dataUrl: canvas.toDataURL("image/png"), width: w, height: h };
}

/**
 * Extract all embedded raw images/photos from inside a PDF file
 */
export async function extractEmbeddedImagesFromPdf(
  file: File,
  options: { minDimension?: number } = {},
  onProgress?: (progress: number) => void
): Promise<ExtractedPdfImage[]> {
  const minDimension = options.minDimension ?? 48;
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  const baseName = file.name.replace(/\.[^/.]+$/, "");
  const OPS = pdfjsLib.OPS as Record<string, number>;

  const extracted: ExtractedPdfImage[] = [];
  const seenSignatures = new Set<string>();

  for (let p = 1; p <= numPages; p++) {
    const page = await pdf.getPage(p);
    // Render tiny hidden viewport first so PDF.js decodes all referenced image XObjects into page.objs
    const vp = page.getViewport({ scale: 0.25 });
    const dummy = document.createElement("canvas");
    dummy.width = Math.max(1, Math.round(vp.width));
    dummy.height = Math.max(1, Math.round(vp.height));
    const dCtx = dummy.getContext("2d");
    if (dCtx) {
      try {
        await page.render({ canvasContext: dCtx, viewport: vp }).promise;
      } catch {
        // continue to operator list
      }
    }

    const opList = await page.getOperatorList();
    let imgIdxOnPage = 0;

    for (let i = 0; i < opList.fnArray.length; i++) {
      const fn = opList.fnArray[i];
      const args = opList.argsArray[i];

      let imgObj: any = null;
      if (fn === OPS.paintImageXObject || fn === OPS.paintJpegXObject) {
        const objName = args?.[0];
        if (typeof objName === "string") {
          imgObj = (await getObjAsync(page.objs, objName)) || (await getObjAsync(page.commonObjs, objName));
        }
      } else if (fn === OPS.paintInlineImageXObject) {
        imgObj = args?.[0];
      }

      if (!imgObj) continue;

      const rendered = await pdfImageObjToBlob(imgObj);
      if (!rendered) continue;
      if (rendered.width < minDimension || rendered.height < minDimension) continue;

      // Deduplicate identical repeated header logos across pages
      const sig = `${rendered.width}x${rendered.height}:${rendered.blob.size}:${rendered.dataUrl.slice(0, 120)}`;
      if (seenSignatures.has(sig)) continue;
      seenSignatures.add(sig);

      imgIdxOnPage++;
      extracted.push({
        id: `p${p}_i${imgIdxOnPage}_${Math.random().toString(36).slice(2, 6)}`,
        pageNumber: p,
        indexOnPage: imgIdxOnPage,
        width: rendered.width,
        height: rendered.height,
        sizeBytes: rendered.blob.size,
        dataUrl: rendered.dataUrl,
        blob: rendered.blob,
        filename: `${baseName}_p${String(p).padStart(2, "0")}_img${String(imgIdxOnPage).padStart(2, "0")}.png`,
      });
    }

    if (onProgress) {
      onProgress(Math.round((p / numPages) * 100));
    }
  }

  return extracted;
}

export async function zipExtractedImages(images: ExtractedPdfImage[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const img of images) {
    zip.file(img.filename, img.blob);
  }
  return await zip.generateAsync({ type: "blob" });
}

/**
 * Batch Image Compressor & Format Converter (JPG / PNG / WebP)
 */
export type ImageTargetFormat = "original" | "image/jpeg" | "image/webp" | "image/png";

export interface CompressedImageResult {
  id: string;
  originalName: string;
  outputName: string;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
  width: number;
  height: number;
  mimeType: string;
  blob: Blob;
  previewUrl: string;
}

export async function compressSingleImage(
  file: File,
  options: {
    format: ImageTargetFormat;
    quality: number; // 0.3 .. 0.95
    maxWidth?: number; // 0 = keep original
  }
): Promise<CompressedImageResult> {
  const srcUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = srcUrl;
    });

    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;
    let targetW = origW;
    let targetH = origH;

    if (options.maxWidth && options.maxWidth > 0 && origW > options.maxWidth) {
      targetW = options.maxWidth;
      targetH = Math.max(1, Math.round((origH * options.maxWidth) / origW));
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");

    let targetMime: string;
    if (options.format === "original") {
      if (file.type === "image/png") targetMime = "image/png";
      else if (file.type === "image/webp") targetMime = "image/webp";
      else targetMime = "image/jpeg";
    } else {
      targetMime = options.format;
    }

    if (targetMime === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetMime, targetMime === "image/png" ? undefined : options.quality)
    );
    if (!blob) throw new Error("이미지 인코딩 실패");

    const extMap: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/webp": "webp",
      "image/png": "png",
    };
    const ext = extMap[targetMime] || "jpg";
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const outputName = `${baseName}_compressed.${ext}`;

    // If keeping original format & no resize & compressed got larger, keep original bytes cleanly
    const finalBlob =
      options.format === "original" && targetW === origW && blob.size >= file.size ? file : blob;
    const savedPercent = Math.max(0, Math.round(((file.size - finalBlob.size) / Math.max(1, file.size)) * 100));

    return {
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      originalName: file.name,
      outputName,
      originalSize: file.size,
      compressedSize: finalBlob.size,
      savedPercent,
      width: targetW,
      height: targetH,
      mimeType: targetMime,
      blob: finalBlob,
      previewUrl: URL.createObjectURL(finalBlob),
    };
  } finally {
    URL.revokeObjectURL(srcUrl);
  }
}

export async function zipCompressedImages(items: CompressedImageResult[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const item of items) {
    zip.file(item.outputName, item.blob);
  }
  return await zip.generateAsync({ type: "blob" });
}
