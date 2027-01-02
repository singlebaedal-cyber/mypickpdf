"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UploadCloud, ArrowRight, ShieldCheck, Zap, Sparkles } from "lucide-react";
import { setPendingFiles } from "@/lib/pending-files-store";
import { trackEvent } from "@/lib/gtag";

interface GuideQuickDropzoneProps {
  toolHref: string;
  toolName: string;
  guideSlug: string;
}

function getAcceptForTool(toolHref: string): { accept: string; fileHint: string; multiple: boolean } {
  if (toolHref === "/hwp-to-pdf") {
    return { accept: ".hwp,.hwpx", fileHint: "HWP / HWPX 파일", multiple: false };
  }
  if (toolHref === "/word-to-pdf") {
    return { accept: ".doc,.docx", fileHint: "Word (.docx) 파일", multiple: false };
  }
  if (toolHref === "/excel-to-pdf") {
    return { accept: ".xls,.xlsx", fileHint: "Excel (.xlsx) 파일", multiple: false };
  }
  if (toolHref === "/powerpoint-to-pdf") {
    return { accept: ".ppt,.pptx", fileHint: "PPT (.pptx) 파일", multiple: false };
  }
  if (toolHref === "/image-to-pdf" || toolHref === "/compress-image") {
    return { accept: "image/*,.jpg,.jpeg,.png,.webp", fileHint: "JPG / PNG / WebP 이미지", multiple: true };
  }
  if (toolHref === "/compress-video" || toolHref === "/video-to-gif") {
    return { accept: "video/*,.mp4,.mov,.webm", fileHint: "MP4 / MOV 동영상", multiple: false };
  }
  if (toolHref === "/merge-pdf" || toolHref === "/compare-pdf") {
    return { accept: ".pdf,application/pdf", fileHint: "PDF 파일 (여러 장 선택 가능)", multiple: true };
  }
  return { accept: ".pdf,application/pdf", fileHint: "PDF 파일", multiple: false };
}

export default function GuideQuickDropzone({
  toolHref,
  toolName,
  guideSlug,
}: GuideQuickDropzoneProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Non-tool destination (e.g. /desktop or /enterprise): show crisp action CTA instead of dropzone
  const isToolRoute =
    toolHref.startsWith("/") &&
    !toolHref.startsWith("/desktop") &&
    !toolHref.startsWith("/enterprise") &&
    !toolHref.startsWith("/guides") &&
    !toolHref.startsWith("/contact");

  if (!isToolRoute) {
    return (
      <div className="my-5 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-rose-950 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg border border-slate-700/60">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>인터넷 0% 망분리 · 오프라인 보안 솔루션</span>
          </div>
          <h3 className="font-extrabold text-base sm:text-lg">{toolName}</h3>
          <p className="text-xs text-slate-300 mt-0.5">
            외부 업로드 차단 환경에서도 100% 작동 · 월 구독 없는 영구 라이선스
          </p>
        </div>
        <Link
          href={toolHref}
          onClick={() => trackEvent("guide_cta_click", "conversion", `${guideSlug}:${toolHref}`)}
          className="px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs sm:text-sm font-black transition-all shrink-0 shadow-md flex items-center gap-1.5"
        >
          <span>자세히 보기</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const { accept, fileHint, multiple } = getAcceptForTool(toolHref);

  const launchWithFiles = (files: File[]) => {
    if (!files.length) return;
    trackEvent("guide_quick_drop_launch", "conversion", `${guideSlug}:${toolHref}`, files.length);
    setPendingFiles(toolHref, files);
    router.push(toolHref);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      launchWithFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      launchWithFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  return (
    <div className="my-5 rounded-3xl bg-gradient-to-br from-rose-50 via-white to-orange-50 border-2 border-rose-200/90 p-5 sm:p-6 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-black">
            <Zap className="w-3 h-3" /> 바로 실행
          </span>
          <h2 className="text-sm sm:text-base font-black text-slate-900">
            글 읽기 전에 여기서 바로 처리하세요 · {toolName}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" /> 서버 업로드 0% · 로그인 없음
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(false);
        }}
        onDrop={handleDrop}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 sm:p-6 transition-all flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isDragOver
            ? "border-rose-500 bg-rose-100/60 scale-[1.01]"
            : "border-rose-300 bg-white hover:border-rose-500 hover:bg-rose-50/40"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-200">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-extrabold text-slate-900">
              {isDragOver
                ? "여기에 파일을 놓으면 즉시 도구가 열립니다!"
                : `${fileHint}을 여기에 끌어다 놓거나 클릭하세요`}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              파일을 선택하면 <strong className="text-slate-700">{toolName}</strong> 화면에 자동으로 불러와집니다.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-sm flex items-center gap-1.5">
            <span>파일 선택 후 바로 시작</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>설치 없이 무료 이용 · 완료 후 원본 파일은 브라우저에서 즉시 폐기됩니다.</span>
        <Link
          href={toolHref}
          onClick={() => trackEvent("guide_direct_tool_link", "conversion", `${guideSlug}:${toolHref}`)}
          className="font-bold text-rose-600 hover:underline inline-flex items-center gap-1"
        >
          <span>도구 전체 화면으로 이동</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
