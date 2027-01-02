"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  UploadCloud,
  FileText,
  Files,
  Minimize2,
  PenTool,
  X,
  ArrowRight,
  Lock,
  Unlock,
  LayoutGrid,
  Crop,
  Image as ImageIcon,
  Presentation,
  FileSpreadsheet,
  Video,
  Sparkles,
  FileSearch,
} from "lucide-react";
import RedPanda from "@/components/RedPanda";
import { useLanguage } from "@/lib/i18n";
import { setPendingFiles } from "@/lib/pending-files-store";

export default function UniversalDragDrop() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const [droppedFileName, setDroppedFileName] = useState<string | null>(null);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);

  useEffect(() => {
    if (pathname !== "/") return;

    let dragCounter = 0;

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files")) {
        dragCounter++;
        setIsDragging(true);
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter <= 0) {
        setIsDragging(false);
        dragCounter = 0;
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter = 0;
      setIsDragging(false);

      if (e.dataTransfer && e.dataTransfer.files.length > 0) {
        const files = Array.from(e.dataTransfer.files);
        setDroppedFiles(files);
        setDroppedFileName(files[0].name);
      }
    };

    window.addEventListener("dragenter", handleDragEnter);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("drop", handleDrop);

    return () => {
      window.removeEventListener("dragenter", handleDragEnter);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("drop", handleDrop);
    };
  }, [pathname]);

  if (pathname !== "/") return null;

  const getRecommendedTools = (filename: string) => {
    const ext = (filename.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] || "").toLowerCase();

    if (ext === "hwp" || ext === "hwpx") {
      return [
        { name: lang === "ko" ? "한글(HWP/HWPX) ➔ PDF·워드·엑셀 변환" : "HWP/HWPX to PDF & Word", href: "/hwp-to-pdf", icon: FileText, color: "from-sky-500 to-blue-600" },
      ];
    }
    if (ext === "pptx" || ext === "ppt") {
      return [
        { name: lang === "ko" ? "파워포인트(PPT) ➔ PDF 변환" : "PowerPoint to PDF", href: "/powerpoint-to-pdf", icon: Presentation, color: "from-orange-500 to-amber-600" },
      ];
    }
    if (ext === "docx" || ext === "doc") {
      return [
        { name: lang === "ko" ? "워드(Word) ➔ PDF 변환" : "Word to PDF", href: "/word-to-pdf", icon: FileText, color: "from-blue-600 to-sky-600" },
      ];
    }
    if (ext === "xlsx" || ext === "xls") {
      return [
        { name: lang === "ko" ? "엑셀(Excel) ➔ PDF 변환" : "Excel to PDF", href: "/excel-to-pdf", icon: FileSpreadsheet, color: "from-emerald-500 to-teal-600" },
      ];
    }
    if (["jpg", "jpeg", "png", "webp", "bmp", "gif"].includes(ext)) {
      return [
        { name: lang === "ko" ? "이미지 용량 줄이기 & WebP/JPG 변환" : "Compress & Convert Image", href: "/compress-image", icon: Minimize2, color: "from-emerald-500 to-teal-600" },
        { name: lang === "ko" ? "이미지(JPG/PNG) ➔ PDF 변환" : "Image to PDF", href: "/image-to-pdf", icon: ImageIcon, color: "from-blue-500 to-indigo-600" },
        { name: lang === "ko" ? "이미지 글자 추출 & 검색 가능 PDF (OCR)" : "Image OCR & Searchable PDF", href: "/ocr-pdf", icon: FileSearch, color: "from-cyan-500 to-sky-600" },
      ];
    }
    if (["mp4", "mov", "webm", "mkv", "avi"].includes(ext)) {
      return [
        { name: lang === "ko" ? "동영상 용량 압축" : "Compress Video", href: "/compress-video", icon: Video, color: "from-purple-600 to-indigo-600" },
        { name: lang === "ko" ? "동영상 GIF 움짤 변환" : "Video to GIF", href: "/video-to-gif", icon: Sparkles, color: "from-pink-500 to-rose-600" },
      ];
    }

    return [
      { name: lang === "ko" ? "PDF 편집기 (서명·도장·텍스트)" : "Edit PDF", href: "/edit-pdf", icon: PenTool, color: "from-rose-500 to-pink-600" },
      { name: lang === "ko" ? "PDF 합치기" : "Merge PDF", href: "/merge-pdf", icon: Files, color: "from-rose-500 to-red-600" },
      { name: lang === "ko" ? "PDF 용량 압축" : "Compress PDF", href: "/compress-pdf", icon: Minimize2, color: "from-emerald-500 to-teal-600" },
      { name: lang === "ko" ? "PDF 페이지 정리·삭제" : "Organize PDF", href: "/organize-pdf", icon: LayoutGrid, color: "from-indigo-500 to-violet-600" },
      { name: lang === "ko" ? "PDF 비밀번호 잠금 / 해제" : "Protect / Unlock PDF", href: "/protect-pdf", icon: Lock, color: "from-slate-700 to-rose-700" },
      { name: lang === "ko" ? "PDF 여백 자르기" : "Crop PDF", href: "/crop-pdf", icon: Crop, color: "from-amber-500 to-orange-600" },
      { name: lang === "ko" ? "PDF ➔ 한글(HWPX) / Word 변환" : "PDF to Word / HWP", href: "/pdf-to-hwp", icon: FileText, color: "from-blue-600 to-cyan-600" },
    ];
  };

  const quickTools = droppedFileName ? getRecommendedTools(droppedFileName) : [];

  return (
    <>
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white animate-in fade-in duration-200 pointer-events-none">
          <div className="w-24 h-24 mb-4 animate-bounce">
            <RedPanda mood="hooray" size={96} />
          </div>
          <div className="w-16 h-16 rounded-3xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center mb-4">
            <UploadCloud className="w-8 h-8 animate-pulse" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-center mb-2 tracking-tight">
            {lang === "ko" ? "파일을 여기에 놓아주세요!" : "Drop your files here!"}
          </h2>
          <p className="text-sm sm:text-base text-slate-300 text-center max-w-md">
            {lang === "ko"
              ? "PDF, 한글(HWP/HWPX), 워드, PPT, 엑셀, 이미지, 동영상까지 파일 형식에 맞는 최적 도구를 자동 추천해 드립니다."
              : "Drop any PDF, Office, HWP, image, or video file to jump directly to the best matching tool."}
          </p>
        </div>
      )}

      {droppedFileName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-5 h-5 text-rose-600 shrink-0" />
                <span className="font-extrabold text-sm text-slate-800 truncate">
                  {droppedFileName}
                </span>
              </div>
              <button
                onClick={() => {
                  setDroppedFileName(null);
                  setDroppedFiles([]);
                }}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">
              {lang === "ko" ? "파일 형식 맞춤 추천 도구:" : "Recommended tools for this file:"}
            </p>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {quickTools.map((tool) => (
                <button
                  key={tool.href}
                  onClick={() => {
                    if (droppedFiles.length > 0) {
                      setPendingFiles(tool.href, droppedFiles);
                    }
                    setDroppedFileName(null);
                    setDroppedFiles([]);
                    router.push(tool.href);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-rose-50 border border-slate-200/60 hover:border-rose-200 transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${tool.color} text-white flex items-center justify-center shadow-2xs shrink-0`}>
                      <tool.icon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-slate-800 group-hover:text-rose-600">
                      {tool.name}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-rose-600 group-hover:translate-x-1 transition-transform shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
