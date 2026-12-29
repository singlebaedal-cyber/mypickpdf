"use client";

import { useState } from "react";
import ToolHeader from "@/components/ToolHeader";
import FileDropzone from "@/components/FileDropzone";
import HowToSection from "@/components/HowToSection";
import FaqSection from "@/components/FaqSection";
import AdBanner from "@/components/AdBanner";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import MascotActionNotice from "@/components/MascotActionNotice";
import { compareTwoPdfs, exportCompareReportPdf, PdfCompareReport } from "@/lib/pdf-compare";
import { downloadBlob } from "@/lib/pdf-utils";
import {
  GitCompareArrows,
  FileText,
  Download,
  RefreshCw,
  Columns,
  Eye,
  FileDiff,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export default function ComparePdfPage() {
  const [leftFile, setLeftFile] = useState<File | null>(null);
  const [rightFile, setRightFile] = useState<File | null>(null);
  const [report, setReport] = useState<PdfCompareReport | null>(null);
  const [activePageIdx, setActivePageIdx] = useState<number>(0);
  const [viewMode, setViewMode] = useState<"overlay" | "side-by-side" | "text">("overlay");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("두 PDF 문서를 정밀 비교하고 있습니다...");

  const handleLeftSelected = (files: File[]) => {
    const pdf = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (pdf) {
      setLeftFile(pdf);
      setReport(null);
    }
  };

  const handleRightSelected = (files: File[]) => {
    const pdf = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (pdf) {
      setRightFile(pdf);
      setReport(null);
    }
  };

  const handleCompare = async () => {
    if (!leftFile || !rightFile) {
      alert("원본 PDF와 수정본 PDF 두 파일을 모두 선택해 주세요.");
      return;
    }

    try {
      setIsProcessing(true);
      setProgress(5);
      const res = await compareTwoPdfs(leftFile, rightFile, (p, msg) => {
        setProgress(p);
        setProgressMsg(msg);
      });
      setReport(res);
      const firstChanged = res.pages.findIndex((p) => p.hasVisualChange);
      setActivePageIdx(firstChanged >= 0 ? firstChanged : 0);
      setIsProcessing(false);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "PDF 비교 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const handleDownloadReport = async () => {
    if (!report) return;
    try {
      const pdfBytes = await exportCompareReportPdf(report);
      downloadBlob(pdfBytes, `pdf_compare_diff_${Date.now()}.pdf`);
    } catch (err) {
      console.error(err);
      alert("비교 리포트 PDF 저장 중 오류가 발생했습니다.");
    }
  };

  const activePage = report?.pages[activePageIdx];

  const howToSteps = [
    {
      step: 1,
      title: "원본·수정본 PDF 업로드",
      desc: "좌측에 기존 원본 PDF(v1), 우측에 수정된 PDF(v2)를 각각 업로드합니다.",
    },
    {
      step: 2,
      title: "픽셀·텍스트 자동 대조",
      desc: "브라우저 엔진이 페이지별 픽셀 차이(빨강·파랑 하이라이트)와 문장 추가/삭제를 1초 만에 감지합니다.",
    },
    {
      step: 3,
      title: "변경점 확인 및 리포트 저장",
      desc: "겹쳐 보기, 나란히 보기, 텍스트 Diff 모드로 검토하고 변경 영역 리포트 PDF를 저장하세요.",
    },
  ];

  const faqItems = [
    {
      question: "계약서나 입찰 제안서 같은 기밀 문서를 비교해도 안전한가요?",
      answer: "네! 두 문서 모두 외부 서버로 전송되지 않고 사용자의 브라우저 메모리 안에서만 비교 분석되므로 보안 유출 위험이 0%입니다.",
    },
    {
      question: "스캔본 PDF나 도표·숫자 변경도 찾아내나요?",
      answer: "네! 텍스트 비교뿐 아니라 픽셀 단위 시각적 비교 엔진을 함께 실행하므로 도장·표·숫자·이미지 수정 사항도 빨간색 하이라이트로 정확히 포착합니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <ToolHeader toolKey="compare" tag="계약서·제안서 수정본 1초 정밀 비교" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12 space-y-6">
        {/* Upload Area */}
        {!report && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left File */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                    1. 원본 문서 (기존 v1)
                  </span>
                  {leftFile && (
                    <button
                      type="button"
                      onClick={() => setLeftFile(null)}
                      className="text-xs text-slate-400 hover:text-rose-600 font-semibold"
                    >
                      다시 선택
                    </button>
                  )}
                </div>
                {!leftFile ? (
                  <FileDropzone onFilesSelected={handleLeftSelected} accept=".pdf,application/pdf" multiple={false} />
                ) : (
                  <div className="p-6 rounded-2xl bg-blue-50/50 border-2 border-blue-300 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 truncate">{leftFile.name}</div>
                      <div className="text-xs text-slate-500">{(leftFile.size / 1024).toFixed(1)} KB • 원본 준비 완료</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right File */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                    2. 수정 문서 (신규 v2)
                  </span>
                  {rightFile && (
                    <button
                      type="button"
                      onClick={() => setRightFile(null)}
                      className="text-xs text-slate-400 hover:text-rose-600 font-semibold"
                    >
                      다시 선택
                    </button>
                  )}
                </div>
                {!rightFile ? (
                  <FileDropzone onFilesSelected={handleRightSelected} accept=".pdf,application/pdf" multiple={false} />
                ) : (
                  <div className="p-6 rounded-2xl bg-rose-50/50 border-2 border-rose-300 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 truncate">{rightFile.name}</div>
                      <div className="text-xs text-slate-500">{(rightFile.size / 1024).toFixed(1)} KB • 수정본 준비 완료</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-center pt-2">
              <button
                onClick={handleCompare}
                disabled={!leftFile || !rightFile}
                className="w-full sm:w-auto px-12 py-4 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-700 hover:to-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-base rounded-2xl shadow-xl flex items-center justify-center gap-2.5 transition-all hover:scale-105"
              >
                <GitCompareArrows className="w-5 h-5" />
                <span>두 PDF 문서 변경점 비교 시작</span>
              </button>
            </div>
          </div>
        )}

        {/* Comparison Results Studio */}
        {report && activePage && (
          <div className="space-y-6 animate-in fade-in">
            {/* Summary Banner */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  {report.changedPageCount > 0 ? (
                    <AlertTriangle className="w-6 h-6 text-rose-600" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  )}
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">
                      {report.changedPageCount > 0
                        ? `총 ${report.totalPages}페이지 중 ${report.changedPageCount}개 페이지에서 변경점이 감지되었습니다`
                        : `총 ${report.totalPages}페이지가 100% 동일합니다!`}
                    </h3>
                    <p className="text-xs text-slate-500">
                      원본 {report.leftPageCount}p vs 수정본 {report.rightPageCount}p • 추가 {report.totalAddedLines}줄 / 삭제{" "}
                      {report.totalRemovedLines}줄
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>변경 하이라이트 PDF 저장</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReport(null);
                    setLeftFile(null);
                    setRightFile(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>새 문서 비교</span>
                </button>
              </div>
            </div>

            {/* View Mode + Page Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setViewMode("overlay")}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                    viewMode === "overlay" ? "bg-white text-rose-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>하이라이트 겹쳐보기</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("side-by-side")}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                    viewMode === "side-by-side" ? "bg-white text-rose-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span>원본·수정본 나란히</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("text")}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                    viewMode === "text" ? "bg-white text-rose-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <FileDiff className="w-3.5 h-3.5" />
                  <span>텍스트 변경점 (Diff)</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {report.pages.map((p, idx) => (
                  <button
                    key={p.pageNumber}
                    type="button"
                    onClick={() => setActivePageIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 border transition-all ${
                      activePageIdx === idx
                        ? "bg-slate-900 text-white border-slate-900"
                        : p.hasVisualChange
                          ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span>P.{p.pageNumber}</span>
                    {p.hasVisualChange && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Viewer Body */}
            {viewMode === "overlay" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 font-bold text-rose-600">
                      <span className="w-3 h-3 rounded bg-rose-600 inline-block" /> 추가/수정된 부분 (빨강)
                    </span>
                    <span className="flex items-center gap-1.5 font-bold text-blue-600">
                      <span className="w-3 h-3 rounded bg-blue-600 inline-block" /> 삭제된 기존 내용 (파랑)
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-600">
                    픽셀 변경률: {activePage.changePercent}%
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 flex justify-center">
                  <img
                    src={activePage.diffImageUrl}
                    alt={`Page ${activePage.pageNumber} Visual Diff`}
                    className="max-h-[760px] w-auto rounded-xl shadow-md bg-white"
                  />
                </div>
              </div>
            )}

            {viewMode === "side-by-side" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 rounded-2xl bg-blue-50/40 border border-blue-200 space-y-2">
                  <div className="text-xs font-extrabold text-blue-800">원본 v1 — 페이지 {activePage.pageNumber}</div>
                  {activePage.leftImageUrl ? (
                    <img src={activePage.leftImageUrl} alt="Left Page" className="w-full rounded-xl bg-white shadow-xs" />
                  ) : (
                    <div className="py-20 text-center text-xs text-slate-400">원본 문서에는 이 페이지가 없습니다.</div>
                  )}
                </div>
                <div className="p-3 rounded-2xl bg-rose-50/40 border border-rose-200 space-y-2">
                  <div className="text-xs font-extrabold text-rose-800">수정본 v2 — 페이지 {activePage.pageNumber}</div>
                  {activePage.rightImageUrl ? (
                    <img src={activePage.rightImageUrl} alt="Right Page" className="w-full rounded-xl bg-white shadow-xs" />
                  ) : (
                    <div className="py-20 text-center text-xs text-slate-400">수정본 문서에서 이 페이지가 삭제되었습니다.</div>
                  )}
                </div>
              </div>
            )}

            {viewMode === "text" && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">페이지 {activePage.pageNumber} 텍스트 줄 단위 비교</span>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-700">+{activePage.addedLines} 추가</span>
                    <span className="text-rose-600">-{activePage.removedLines} 삭제</span>
                  </div>
                </div>
                <div className="max-h-[540px] overflow-y-auto p-3 font-mono text-xs space-y-1">
                  {activePage.textDiff.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">
                      이 페이지에는 추출 가능한 텍스트 레이어가 없습니다. [하이라이트 겹쳐보기] 탭에서 시각적 차이를 확인하세요.
                    </p>
                  ) : (
                    activePage.textDiff.map((line, i) => (
                      <div
                        key={i}
                        className={`px-3 py-1.5 rounded-lg whitespace-pre-wrap break-words ${
                          line.type === "added"
                            ? "bg-emerald-100/80 text-emerald-950 font-bold border-l-4 border-emerald-500"
                            : line.type === "removed"
                              ? "bg-rose-100/80 text-rose-950 line-through border-l-4 border-rose-500"
                              : "bg-white text-slate-600"
                        }`}
                      >
                        <span className="inline-block w-5 select-none opacity-60">
                          {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
                        </span>
                        {line.text}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 문서 비교" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 비교 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay isProcessing={isProcessing} progress={progress} message={progressMsg} />
    </div>
  );
}
