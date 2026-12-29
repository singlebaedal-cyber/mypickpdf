"use client";

import { useState } from "react";
import ToolHeader from "@/components/ToolHeader";
import FileDropzone from "@/components/FileDropzone";
import HowToSection from "@/components/HowToSection";
import FaqSection from "@/components/FaqSection";
import DeepGuideSection from "@/components/DeepGuideSection";
import AdBanner from "@/components/AdBanner";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import MascotActionNotice from "@/components/MascotActionNotice";
import {
  getPDFPageCount,
  parsePageRange,
  extractPDFPages,
  splitPDFToZip,
  renderPdfThumbnails,
  downloadBlob,
} from "@/lib/pdf-utils";
import { Split, Download, FileText, RefreshCw, Archive, Layers, Check } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { getToolContent } from "@/lib/tool-content-data";

type SplitMode = "extract" | "individual" | "fixed";

function indicesToRangeString(indices: number[]): string {
  if (indices.length === 0) return "";
  const sorted = Array.from(new Set(indices)).sort((a, b) => a - b);
  const parts: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      parts.push(start === prev ? `${start + 1}` : `${start + 1}-${prev + 1}`);
      start = sorted[i];
      prev = sorted[i];
    }
  }
  parts.push(start === prev ? `${start + 1}` : `${start + 1}-${prev + 1}`);
  return parts.join(", ");
}

export default function SplitPdfPage() {
  const { lang } = useLanguage();
  getToolContent("split-pdf", lang);

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [splitMode, setSplitMode] = useState<SplitMode>("extract");
  const [rangeInput, setRangeInput] = useState<string>("1");
  const [selectedIndices, setSelectedIndices] = useState<number[]>([0]);
  const [chunkSize, setChunkSize] = useState<number>(2);
  const [thumbnails, setThumbnails] = useState<{ pageNumber: number; dataUrl: string }[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [splitResult, setSplitResult] = useState<{
    data: Uint8Array | Blob;
    filename: string;
    mime: string;
    summary: string;
  } | null>(null);

  const handleFileSelected = async (files: File[]) => {
    const pdfFile = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdfFile) return;

    setFile(pdfFile);
    setSplitResult(null);
    setThumbnails([]);

    try {
      const count = await getPDFPageCount(pdfFile);
      setPageCount(count);
      const initIndices = Array.from({ length: Math.min(count, 3) }, (_, i) => i);
      setSelectedIndices(initIndices);
      setRangeInput(indicesToRangeString(initIndices));

      setLoadingThumbs(true);
      renderPdfThumbnails(pdfFile, { maxWidth: 180, maxPages: 40 })
        .then((thumbs) => setThumbnails(thumbs))
        .catch(() => {})
        .finally(() => setLoadingThumbs(false));
    } catch (e) {
      console.error(e);
      alert("PDF 페이지 수를 읽는 중 문제가 발생했습니다.");
    }
  };

  const syncRangeChange = (val: string) => {
    setRangeInput(val);
    if (pageCount > 0) {
      setSelectedIndices(parsePageRange(val, pageCount));
    }
  };

  const togglePageSelection = (pageIdx: number) => {
    const next = selectedIndices.includes(pageIdx)
      ? selectedIndices.filter((i) => i !== pageIdx)
      : [...selectedIndices, pageIdx].sort((a, b) => a - b);
    setSelectedIndices(next);
    setRangeInput(indicesToRangeString(next));
  };

  const handleSplit = async () => {
    if (!file || pageCount === 0) return;

    const baseName = file.name.replace(/\.[^/.]+$/, "");

    if (splitMode === "extract") {
      const pageIndices = parsePageRange(rangeInput, pageCount);
      if (pageIndices.length === 0) {
        alert(`올바른 페이지 번호나 범위를 입력하거나 썸네일을 선택해 주세요. (1 ~ ${pageCount} 페이지)`);
        return;
      }

      try {
        setIsProcessing(true);
        setProgress(25);
        const result = await extractPDFPages(file, pageIndices);
        setProgress(100);
        const filename = `split_${baseName}_${pageIndices.length}p.pdf`;
        setSplitResult({
          data: result,
          filename,
          mime: "application/pdf",
          summary: `선택하신 ${pageIndices.length}페이지가 새 PDF로 추출되었습니다.`,
        });
        setIsProcessing(false);
        downloadBlob(result, filename, "application/pdf");
      } catch (err) {
        console.error(err);
        alert("페이지 추출 중 오류가 발생했습니다.");
        setIsProcessing(false);
      }
      return;
    }

    // Individual or Fixed-size ZIP split
    try {
      setIsProcessing(true);
      setProgress(10);
      const { blob, fileCount } = await splitPDFToZip(
        file,
        {
          mode: splitMode === "individual" ? "individual" : "fixed",
          chunkSize: splitMode === "fixed" ? chunkSize : 1,
        },
        (p) => setProgress(p)
      );
      const filename = `${baseName}_split_${fileCount}files.zip`;
      setSplitResult({
        data: blob,
        filename,
        mime: "application/zip",
        summary: `총 ${fileCount}개의 개별 PDF 파일로 분할되어 ZIP으로 압축되었습니다.`,
      });
      setIsProcessing(false);
      downloadBlob(blob, filename, "application/zip");
    } catch (err) {
      console.error(err);
      alert("PDF 분할 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <ToolHeader toolKey="split" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12">
        {!file ? (
          <FileDropzone onFilesSelected={handleFileSelected} multiple={false} />
        ) : (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm truncate max-w-sm">{file.name}</h4>
                  <p className="text-xs text-slate-500">
                    총 <span className="font-extrabold text-rose-600">{pageCount}</span>개 페이지 •{" "}
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setFile(null);
                  setSplitResult(null);
                  setThumbnails([]);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600 flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> 다른 파일 선택
              </button>
            </div>

            {!splitResult && (
              <MascotActionNotice
                mood="ready"
                title={`총 ${pageCount}페이지 문서가 준비되었습니다!`}
                description="원하는 페이지를 썸네일로 직접 클릭해 추출하거나, 모든 페이지를 1장씩 / N장씩 개별 PDF(ZIP)로 일괄 분할할 수 있습니다."
                actionHint="분할 방식을 선택한 뒤 [분할 시작] 버튼을 클릭하세요"
              />
            )}

            {/* Split Mode Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSplitMode("extract")}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  splitMode === "extract"
                    ? "border-rose-500 bg-rose-50/50 ring-2 ring-rose-200/60"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900 mb-1">
                  <Split className="w-4 h-4 text-rose-600" />
                  <span>원하는 페이지 추출 (1개 PDF)</span>
                </div>
                <p className="text-[11px] text-slate-600">썸네일을 클릭하거나 범위(예: 1-3, 5)를 지정해 추출</p>
              </button>

              <button
                type="button"
                onClick={() => setSplitMode("individual")}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  splitMode === "individual"
                    ? "border-rose-500 bg-rose-50/50 ring-2 ring-rose-200/60"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900 mb-1">
                  <Archive className="w-4 h-4 text-indigo-600" />
                  <span>모든 페이지 개별 분할 (ZIP)</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  총 {pageCount}페이지를 1장씩 {pageCount}개의 PDF로 분리해 ZIP 저장
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSplitMode("fixed")}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  splitMode === "fixed"
                    ? "border-rose-500 bg-rose-50/50 ring-2 ring-rose-200/60"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900 mb-1">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  <span>일정 장수씩 묶어 분할 (ZIP)</span>
                </div>
                <p className="text-[11px] text-slate-600">2장·3장 등 고정 간격으로 계약서·스캔본 일괄 분리</p>
              </button>
            </div>

            {/* Mode-Specific Controls */}
            {splitMode === "extract" && (
              <div className="p-6 rounded-2xl bg-rose-50/40 border border-rose-100/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Split className="w-4 h-4 text-rose-600" /> 추출할 페이지 선택 ({selectedIndices.length}페이지 선택됨)
                  </h4>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => syncRangeChange(`1`)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 font-semibold"
                    >
                      1페이지만
                    </button>
                    <button
                      type="button"
                      onClick={() => syncRangeChange(pageCount > 1 ? `1-${Math.ceil(pageCount / 2)}` : "1")}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 font-semibold"
                    >
                      전반부
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const odd = Array.from({ length: pageCount }, (_, i) => i).filter((i) => i % 2 === 0);
                        setSelectedIndices(odd);
                        setRangeInput(indicesToRangeString(odd));
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 font-semibold"
                    >
                      홀수 페이지
                    </button>
                    <button
                      type="button"
                      onClick={() => syncRangeChange(`1-${pageCount}`)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 font-semibold"
                    >
                      전체 선택
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIndices([]);
                        setRangeInput("");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 font-semibold"
                    >
                      선택 해제
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <input
                    type="text"
                    value={rangeInput}
                    onChange={(e) => syncRangeChange(e.target.value)}
                    placeholder="예: 1-3, 5, 8-10"
                    className="flex-grow px-4 py-3 bg-white border border-slate-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 rounded-xl font-mono text-sm text-slate-800"
                  />
                  <button
                    onClick={handleSplit}
                    className="px-8 py-3.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm rounded-xl shadow-md shadow-rose-600/30 flex items-center justify-center gap-2 shrink-0 transition-all hover:shadow-lg"
                  >
                    <Split className="w-4 h-4" />
                    <span>선택 {selectedIndices.length}페이지 추출하기</span>
                  </button>
                </div>

                {/* Visual Page Thumbnail Grid */}
                {loadingThumbs && (
                  <p className="text-xs text-slate-500 animate-pulse">페이지 미리보기 썸네일을 불러오는 중...</p>
                )}
                {thumbnails.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-600 mb-2">
                      클릭하여 추출할 페이지를 선택/해제하세요 {pageCount > 40 ? "(최대 40페이지 미리보기, 이후는 위 범위 입력 사용)" : ""}
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3 max-h-[380px] overflow-y-auto p-1">
                      {thumbnails.map((thumb) => {
                        const idx = thumb.pageNumber - 1;
                        const isSelected = selectedIndices.includes(idx);
                        return (
                          <button
                            key={thumb.pageNumber}
                            type="button"
                            onClick={() => togglePageSelection(idx)}
                            className={`group relative rounded-xl p-1.5 border-2 transition-all bg-white ${
                              isSelected
                                ? "border-rose-500 ring-2 ring-rose-200 shadow-sm"
                                : "border-slate-200 opacity-65 hover:opacity-100 hover:border-slate-300"
                            }`}
                          >
                            <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-slate-100 flex items-center justify-center">
                              <img
                                src={thumb.dataUrl}
                                alt={`Page ${thumb.pageNumber}`}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="mt-1 flex items-center justify-between px-1">
                              <span className="text-[11px] font-bold text-slate-700">{thumb.pageNumber}p</span>
                              {isSelected && (
                                <span className="w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center">
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {splitMode === "individual" && (
              <div className="p-6 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-base">
                    총 {pageCount}페이지를 1장씩 개별 PDF 파일로 분할
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    {file.name.replace(/\.[^/.]+$/, "")}_page_01.pdf ~ page_{String(pageCount).padStart(2, "0")}.pdf 파일이
                    하나의 ZIP 파일로 묶여 다운로드됩니다.
                  </p>
                </div>
                <button
                  onClick={handleSplit}
                  className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 shrink-0"
                >
                  <Archive className="w-4 h-4" />
                  <span>{pageCount}개 개별 PDF(ZIP) 분할 시작</span>
                </button>
              </div>
            )}

            {splitMode === "fixed" && (
              <div className="p-6 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-sm font-extrabold text-slate-900">몇 페이지씩 묶어서 분할할까요?</label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, pageCount)}
                    value={chunkSize}
                    onChange={(e) => setChunkSize(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-20 px-3 py-2 rounded-xl bg-white border border-slate-300 font-bold text-sm text-center text-slate-900"
                  />
                  <span className="text-xs text-slate-600">
                    페이지씩 분할 ➔ 총 <strong>{Math.ceil(pageCount / Math.max(1, chunkSize))}개</strong> PDF (ZIP) 생성
                  </span>
                </div>
                <button
                  onClick={handleSplit}
                  className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 shrink-0"
                >
                  <Layers className="w-4 h-4" />
                  <span>{chunkSize}장씩 분할(ZIP) 시작</span>
                </button>
              </div>
            )}

            {/* Split Success Download */}
            {splitResult && (
              <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="PDF 분할이 성공적으로 완료되었습니다!"
                  description={splitResult.summary}
                  actionHint="[결과 파일 다시 다운로드] 버튼을 클릭하세요"
                  className="border-0 bg-transparent p-0 flex-1 shadow-none"
                />
                <button
                  onClick={() => downloadBlob(splitResult.data, splitResult.filename, splitResult.mime)}
                  className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-2 shrink-0 hover:scale-105 transition-transform"
                >
                  <Download className="w-4 h-4" />
                  <span>결과 파일 다시 다운로드</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolSlug="split-pdf" />
      <DeepGuideSection toolSlug="split-pdf" />
      <AdBanner format="responsive" />
      <FaqSection toolSlug="split-pdf" />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="지정된 방식으로 PDF 페이지를 정밀 분할하고 있습니다..."
      />
    </div>
  );
}
