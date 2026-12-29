"use client";

import { useState } from "react";
import ToolHeader from "@/components/ToolHeader";
import FileDropzone from "@/components/FileDropzone";
import HowToSection from "@/components/HowToSection";
import FaqSection from "@/components/FaqSection";
import AdBanner from "@/components/AdBanner";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import MascotActionNotice from "@/components/MascotActionNotice";
import UploadedFileCard from "@/components/UploadedFileCard";
import { cropPdfPages } from "@/lib/pdf-security";
import { renderPdfThumbnails, downloadBlob, getPDFPageCount } from "@/lib/pdf-utils";
import { Crop, Download, CheckCircle, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

export default function CropPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [previewPages, setPreviewPages] = useState<{ pageNumber: number; dataUrl: string }[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [topPct, setTopPct] = useState<number>(5);
  const [bottomPct, setBottomPct] = useState<number>(5);
  const [leftPct, setLeftPct] = useState<number>(5);
  const [rightPct, setRightPct] = useState<number>(5);
  const [applyTo, setApplyTo] = useState<"all" | "current">("all");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [croppedBlob, setCroppedBlob] = useState<Uint8Array | null>(null);

  const handleFileSelected = async (files: File[]) => {
    const pdfFile = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdfFile) return;

    setFile(pdfFile);
    setCroppedBlob(null);
    setCurrentIdx(0);
    setPreviewPages([]);

    try {
      const count = await getPDFPageCount(pdfFile);
      setPageCount(count);
      const thumbs = await renderPdfThumbnails(pdfFile, { maxWidth: 640, maxPages: 12 });
      setPreviewPages(thumbs);
    } catch (err) {
      console.error(err);
    }
  };

  const applyPreset = (t: number, b: number, l: number, r: number) => {
    setTopPct(t);
    setBottomPct(b);
    setLeftPct(l);
    setRightPct(r);
    setCroppedBlob(null);
  };

  const handleCrop = async () => {
    if (!file) return;
    try {
      setIsProcessing(true);
      setProgress(15);
      const bytes = await cropPdfPages(
        file,
        {
          topPct,
          bottomPct,
          leftPct,
          rightPct,
          applyTo,
          pageIndex: currentIdx,
        },
        (p) => setProgress(p)
      );
      setCroppedBlob(bytes);
      setIsProcessing(false);
      downloadBlob(bytes, `cropped_${file.name}`);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "PDF 여백 자르기 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const activeThumb = previewPages[currentIdx];

  const howToSteps = [
    {
      step: 1,
      title: "PDF 업로드",
      desc: "여백이나 검은 스캔 테두리를 잘라내고 싶은 PDF 문서를 선택합니다.",
    },
    {
      step: 2,
      title: "자르기 영역 실시간 조절",
      desc: "프리셋(5% 스캔 테두리, 10% 문서 여백 등) 또는 상하좌우 슬라이더로 남길 영역을 시각적으로 맞춥니다.",
    },
    {
      step: 3,
      title: "무손실 벡터 PDF 저장",
      desc: "글자 화질 저하 없이 모든 페이지 또는 선택한 페이지의 CropBox만 깔끔하게 잘라 저장합니다.",
    },
  ];

  const faqItems = [
    {
      question: "여백을 자르면 글자나 표가 흐려지나요?",
      answer: "전혀 흐려지지 않습니다! 이미지를 다시 압축하지 않고 PDF의 표준 CropBox/MediaBox 영역만 정밀하게 재설정하는 100% 무손실 벡터 크롭 방식입니다.",
    },
    {
      question: "스캔한 책이나 영수증의 검은 테두리도 한 번에 제거되나요?",
      answer: "네! [스캔 테두리 제거 (5%)] 프리셋을 누르고 [전체 페이지 일괄 적용]을 선택하면 수십 페이지의 불필요한 테두리가 1초 만에 정리됩니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <ToolHeader toolKey="crop" tag="100% 무손실 벡터 크롭 · 스캔 테두리 제거" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12">
        {!file ? (
          <FileDropzone onFilesSelected={handleFileSelected} accept=".pdf,application/pdf" multiple={false} />
        ) : (
          <div className="space-y-6">
            <UploadedFileCard
              file={file}
              pageCount={pageCount}
              onReset={() => {
                setFile(null);
                setPreviewPages([]);
                setCroppedBlob(null);
              }}
              nextStepTitle="여백을 자를 PDF가 준비되었습니다!"
              nextStepHint="오른쪽 슬라이더나 프리셋으로 점선 영역(남길 부분)을 맞춘 뒤 저장하세요."
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Live Visual Crop Preview */}
              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col items-center space-y-4">
                <div className="w-full flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>실시간 자르기 영역 미리보기 (어두운 부분이 잘려 나갑니다)</span>
                  {previewPages.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                        className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="font-mono">
                        {currentIdx + 1} / {previewPages.length}
                      </span>
                      <button
                        type="button"
                        disabled={currentIdx >= previewPages.length - 1}
                        onClick={() => setCurrentIdx((i) => Math.min(previewPages.length - 1, i + 1))}
                        className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {activeThumb ? (
                  <div className="relative inline-block max-w-full overflow-hidden rounded-xl shadow-lg bg-white">
                    <img
                      src={activeThumb.dataUrl}
                      alt={`Page ${activeThumb.pageNumber}`}
                      className="block max-h-[520px] w-auto select-none"
                    />
                    {/* Shaded cropped-out margins */}
                    <div
                      className="absolute top-0 left-0 right-0 bg-slate-900/55 pointer-events-none"
                      style={{ height: `${topPct}%` }}
                    />
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-slate-900/55 pointer-events-none"
                      style={{ height: `${bottomPct}%` }}
                    />
                    <div
                      className="absolute left-0 bg-slate-900/55 pointer-events-none"
                      style={{ top: `${topPct}%`, bottom: `${bottomPct}%`, width: `${leftPct}%` }}
                    />
                    <div
                      className="absolute right-0 bg-slate-900/55 pointer-events-none"
                      style={{ top: `${topPct}%`, bottom: `${bottomPct}%`, width: `${rightPct}%` }}
                    />
                    {/* Crisp kept-area dashed frame */}
                    <div
                      className="absolute border-2 border-dashed border-rose-500 pointer-events-none"
                      style={{
                        top: `${topPct}%`,
                        bottom: `${bottomPct}%`,
                        left: `${leftPct}%`,
                        right: `${rightPct}%`,
                      }}
                    />
                  </div>
                ) : (
                  <div className="py-24 text-xs text-slate-400 animate-pulse">페이지 미리보기를 렌더링하는 중...</div>
                )}
              </div>

              {/* Right: Crop Controls */}
              <div className="lg:col-span-5 space-y-5 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-700">빠른 자르기 프리셋</span>
                    <button
                      type="button"
                      onClick={() => applyPreset(0, 0, 0, 0)}
                      className="text-[11px] font-bold text-slate-500 hover:text-rose-600 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> 초기화
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => applyPreset(5, 5, 5, 5)}
                      className="p-2 rounded-xl bg-white border border-slate-200 hover:border-rose-400 font-bold text-slate-700"
                    >
                      스캔 테두리 제거 (5%)
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset(10, 10, 10, 10)}
                      className="p-2 rounded-xl bg-white border border-slate-200 hover:border-rose-400 font-bold text-slate-700"
                    >
                      문서 여백 제거 (10%)
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset(0, 48, 0, 0)}
                      className="p-2 rounded-xl bg-white border border-slate-200 hover:border-rose-400 font-bold text-slate-700"
                    >
                      상단 절반만 남기기
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset(48, 0, 0, 0)}
                      className="p-2 rounded-xl bg-white border border-slate-200 hover:border-rose-400 font-bold text-slate-700"
                    >
                      하단 절반만 남기기
                    </button>
                  </div>
                </div>

                {/* Sliders */}
                <div className="space-y-3">
                  {[
                    { label: "위쪽 여백 자르기 (Top)", val: topPct, set: setTopPct },
                    { label: "아래쪽 여백 자르기 (Bottom)", val: bottomPct, set: setBottomPct },
                    { label: "왼쪽 여백 자르기 (Left)", val: leftPct, set: setLeftPct },
                    { label: "오른쪽 여백 자르기 (Right)", val: rightPct, set: setRightPct },
                  ].map((ctrl) => (
                    <div key={ctrl.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700">{ctrl.label}</span>
                        <span className="font-mono font-extrabold text-rose-600">{ctrl.val}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={45}
                        step={1}
                        value={ctrl.val}
                        onChange={(e) => {
                          ctrl.set(Number(e.target.value));
                          setCroppedBlob(null);
                        }}
                        className="w-full accent-rose-600 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>

                {/* Apply Scope */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <label className="text-xs font-extrabold text-slate-700 block">적용 범위</label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setApplyTo("all")}
                      className={`py-2.5 px-3 rounded-xl font-bold border transition-all ${
                        applyTo === "all"
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      전체 {pageCount}페이지 적용
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplyTo("current")}
                      className={`py-2.5 px-3 rounded-xl font-bold border transition-all ${
                        applyTo === "current"
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      현재 {currentIdx + 1}페이지만
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleCrop}
                  className="w-full py-4 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-black text-base rounded-2xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                >
                  <Crop className="w-5 h-5" />
                  <span>PDF 여백 자르기 & 다운로드</span>
                </button>
              </div>
            </div>

            {croppedBlob && (
              <div className="space-y-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="PDF 무손실 여백 자르기가 완료되었습니다!"
                  description="글자 선명도 손실 없이 깔끔하게 잘린 새 PDF가 생성되었습니다."
                  actionHint="아래 [잘린 PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
                />
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-emerald-900">크롭된 PDF 다운로드 준비 완료</h4>
                      <p className="text-xs text-emerald-700">파일명: cropped_{file.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => downloadBlob(croppedBlob, `cropped_${file.name}`)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 shrink-0 hover:scale-105 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>잘린 PDF 다시 다운로드</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 여백 자르기" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 자르기 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="PDF 여백 영역을 무손실 벡터로 자르고 있습니다..."
      />
    </div>
  );
}
