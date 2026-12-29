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
import StepBadge from "@/components/StepBadge";
import { reportAppError } from "@/lib/app-events";
import { rotatePDFPerPage, renderPdfThumbnails, downloadBlob, getPDFPageCount } from "@/lib/pdf-utils";
import { RotateCw, RotateCcw, Download, CheckCircle, RefreshCw } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { getToolContent } from "@/lib/tool-content-data";

export default function RotatePdfPage() {
  const { lang } = useLanguage();
  const toolContent = getToolContent("rotate-pdf", lang);
  const ui = toolContent.ui || {};

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [pageRotations, setPageRotations] = useState<Record<number, number>>({});
  const [thumbnails, setThumbnails] = useState<{ pageNumber: number; dataUrl: string }[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rotatedBlob, setRotatedBlob] = useState<Uint8Array | null>(null);

  const rotatedCount = Object.values(pageRotations).filter((deg) => ((deg % 360) + 360) % 360 !== 0).length;

  const handleFileSelected = async (files: File[]) => {
    const pdfFile = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdfFile) return;

    setFile(pdfFile);
    setRotatedBlob(null);
    setPageRotations({});
    setThumbnails([]);

    try {
      const count = await getPDFPageCount(pdfFile);
      setPageCount(count);
      setLoadingThumbs(true);
      renderPdfThumbnails(pdfFile, { maxWidth: 200, maxPages: 48 })
        .then((thumbs) => setThumbnails(thumbs))
        .catch(() => {})
        .finally(() => setLoadingThumbs(false));
    } catch {
      setPageCount(1);
    }
  };

  const rotateAllPages = (delta: number) => {
    setPageRotations((prev) => {
      const next: Record<number, number> = { ...prev };
      for (let i = 0; i < pageCount; i++) {
        next[i] = (((prev[i] || 0) + delta) % 360 + 360) % 360;
      }
      return next;
    });
    setRotatedBlob(null);
  };

  const rotateSinglePage = (idx: number, delta: number) => {
    setPageRotations((prev) => ({
      ...prev,
      [idx]: (((prev[idx] || 0) + delta) % 360 + 360) % 360,
    }));
    setRotatedBlob(null);
  };

  const handleRotate = async () => {
    if (!file) return;
    if (rotatedCount === 0) {
      reportAppError({
        toolId: "rotate-pdf",
        toolName: "PDF 회전 & 바로잡기",
        errorMessage: "회전된 페이지가 없습니다.",
        technicalDetails: "전체 회전 또는 각 페이지 카드의 회전 버튼을 클릭해 각도를 맞춰주세요.",
        suggestedAction: "1단계 회전 버튼 클릭 안내",
      });
      return;
    }

    try {
      setIsProcessing(true);
      setProgress(30);

      const result = await rotatePDFPerPage(file, pageRotations);
      setProgress(100);
      setRotatedBlob(result);
      setIsProcessing(false);

      downloadBlob(result, `rotated_${file.name}`);
    } catch (err: any) {
      console.error(err);
      setIsProcessing(false);
      reportAppError({
        toolId: "rotate-pdf",
        toolName: "PDF 회전 & 바로잡기",
        errorMessage: "PDF 회전 처리 중 오류가 발생했습니다.",
        technicalDetails: err?.message || String(err),
        suggestedAction: "PDF 회전 엔진 자동 복구",
        onRetry: () => handleRotate(),
      });
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <ToolHeader toolKey="rotate" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12">
        {!file ? (
          <FileDropzone onFilesSelected={handleFileSelected} multiple={false} />
        ) : (
          <div className="space-y-6">
            <UploadedFileCard
              file={file}
              pageCount={pageCount}
              onReset={() => {
                setFile(null);
                setRotatedBlob(null);
                setPageRotations({});
                setThumbnails([]);
              }}
              nextStepTitle="PDF 문서가 안전하게 등록되었습니다!"
              nextStepHint={
                rotatedCount === 0
                  ? "전체 일괄 회전 또는 뒤집힌 특정 페이지만 골라 개별 회전할 수 있습니다."
                  : `${rotatedCount}개 페이지 회전 설정 완료! 아래 저장 버튼을 눌러 다운로드하세요.`
              }
            />

            {/* Global Controls */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 flex-wrap">
                <StepBadge
                  step={1}
                  label={rotatedCount === 0 ? "1단계: 전체 또는 개별 페이지 회전" : `${rotatedCount}개 페이지 회전 지정됨`}
                  isCompleted={rotatedCount > 0}
                  isCurrent={rotatedCount === 0}
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => rotateAllPages(-90)}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 shadow-2xs transition-all"
                >
                  <RotateCcw className="w-4 h-4 text-rose-600" />
                  <span>{ui.btn_rotate_left || "전체 왼쪽 90°"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => rotateAllPages(90)}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-all"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>{ui.btn_rotate_right || "전체 오른쪽 90°"}</span>
                </button>
                {rotatedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setPageRotations({})}
                    className="px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>각도 초기화</span>
                  </button>
                )}
              </div>
            </div>

            {/* Real Page Thumbnail Grid with Per-Page Rotation */}
            <div className="p-4 sm:p-6 rounded-3xl bg-slate-50/70 border border-slate-200">
              {loadingThumbs && (
                <p className="text-xs text-slate-500 text-center py-8 animate-pulse">
                  실제 PDF 페이지 미리보기를 렌더링하는 중...
                </p>
              )}

              {!loadingThumbs && thumbnails.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[520px] overflow-y-auto p-1">
                  {thumbnails.map((thumb) => {
                    const idx = thumb.pageNumber - 1;
                    const deg = pageRotations[idx] || 0;
                    return (
                      <div
                        key={thumb.pageNumber}
                        className={`rounded-2xl p-3 bg-white border-2 transition-all flex flex-col items-center ${
                          deg !== 0 ? "border-rose-400 shadow-sm ring-2 ring-rose-100" : "border-slate-200"
                        }`}
                      >
                        <div className="w-full flex items-center justify-between mb-2">
                          <span className="text-xs font-extrabold text-slate-700">P.{thumb.pageNumber}</span>
                          {deg !== 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-black">
                              +{deg}°
                            </span>
                          )}
                        </div>

                        <div className="w-full aspect-[3/4] rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center p-2 mb-3">
                          <img
                            src={thumb.dataUrl}
                            alt={`Page ${thumb.pageNumber}`}
                            className="max-w-full max-h-full object-contain transition-transform duration-200"
                            style={{ transform: `rotate(${deg}deg)` }}
                          />
                        </div>

                        <div className="flex items-center gap-2 w-full">
                          <button
                            type="button"
                            onClick={() => rotateSinglePage(idx, -90)}
                            className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                            title="이 페이지만 왼쪽 90° 회전"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>좌</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => rotateSinglePage(idx, 90)}
                            className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                            title="이 페이지만 오른쪽 90° 회전"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>우</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {pageCount > 48 && (
                <p className="text-[11px] text-slate-500 mt-3 text-center">
                  * 미리보기는 최대 48페이지까지 표시되며, 상단 [전체 회전] 버튼은 전체 {pageCount}페이지에 일괄 적용됩니다.
                </p>
              )}
            </div>

            {/* Step 2 Save Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <StepBadge
                  step={2}
                  label={rotatedCount > 0 ? "2단계: 회전 적용 후 영구 저장" : "2단계: 회전 선택 후 저장"}
                  isCurrent={rotatedCount > 0}
                  isCompleted={false}
                />
                <span className="text-xs text-slate-500">
                  화질 손실 0%로 PDF 회전 메타데이터만 영구 저장합니다.
                </span>
              </div>

              <button
                onClick={handleRotate}
                disabled={rotatedCount === 0}
                className={`w-full sm:w-auto px-10 py-4 font-black text-base rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all ${
                  rotatedCount > 0
                    ? "bg-gradient-to-r from-rose-600 via-red-600 to-rose-600 hover:from-rose-700 hover:to-red-700 text-white ring-4 ring-rose-300 shadow-rose-600/40 hover:scale-105"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                <RotateCw className="w-5 h-5" />
                <span>
                  {rotatedCount > 0 ? `${rotatedCount}페이지 회전 영구 저장하기` : "회전 상태로 영구 저장하기"}
                </span>
              </button>
            </div>

            {rotatedBlob && (
              <div className="space-y-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="PDF 회전 저장이 성공적으로 완료되었습니다!"
                  description="개별·전체 회전이 반영된 새 PDF가 준비되었습니다. 내 컴퓨터에 바로 저장하세요."
                  actionHint="아래 [회전 PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
                />
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-emerald-900">회전 저장이 완료되었습니다!</h4>
                      <p className="text-xs text-emerald-700">다운로드가 시작되지 않았다면 버튼을 클릭하세요.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => downloadBlob(rotatedBlob, `rotated_${file.name}`)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-2 shrink-0 hover:scale-105 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>회전 PDF 다시 다운로드</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolSlug="rotate-pdf" />
      <AdBanner format="responsive" />
      <FaqSection toolSlug="rotate-pdf" />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="PDF 페이지별 회전 각도를 영구 저장하고 있습니다..."
      />
    </div>
  );
}
