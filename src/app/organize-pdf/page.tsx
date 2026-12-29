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
import { organizePdfPages } from "@/lib/pdf-security";
import { renderPdfThumbnails, downloadBlob, getPDFPageCount } from "@/lib/pdf-utils";
import {
  LayoutGrid,
  Download,
  CheckCircle,
  Trash2,
  RotateCw,
  CopyPlus,
  ArrowUpDown,
  RefreshCw,
  GripVertical,
} from "lucide-react";

interface PageCard {
  uid: string;
  sourcePageIndex: number;
  originalPageNum: number;
  dataUrl: string;
  rotationDelta: number;
}

export default function OrganizePdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [origPageCount, setOrigPageCount] = useState<number>(0);
  const [cards, setCards] = useState<PageCard[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState<boolean>(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultBlob, setResultBlob] = useState<Uint8Array | null>(null);

  const handleFileSelected = async (files: File[]) => {
    const pdfFile = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdfFile) return;

    setFile(pdfFile);
    setResultBlob(null);
    setCards([]);

    try {
      const count = await getPDFPageCount(pdfFile);
      setOrigPageCount(count);
      setLoadingThumbs(true);
      const thumbs = await renderPdfThumbnails(pdfFile, { maxWidth: 190, maxPages: 80 });
      const initialCards: PageCard[] = [];
      for (let i = 0; i < count; i++) {
        const thumb = thumbs.find((t) => t.pageNumber === i + 1);
        initialCards.push({
          uid: `p-${i}-${Date.now()}`,
          sourcePageIndex: i,
          originalPageNum: i + 1,
          dataUrl: thumb?.dataUrl || "",
          rotationDelta: 0,
        });
      }
      setCards(initialCards);
    } catch (err) {
      console.error(err);
      alert("PDF 페이지를 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoadingThumbs(false);
    }
  };

  const handleDropCard = (dropIdx: number) => {
    if (dragIdx === null || dragIdx === dropIdx) {
      setDragIdx(null);
      return;
    }
    const next = [...cards];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(dropIdx, 0, moved);
    setCards(next);
    setDragIdx(null);
    setResultBlob(null);
  };

  const rotateCard = (idx: number) => {
    setCards((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, rotationDelta: (c.rotationDelta + 90) % 360 } : c))
    );
    setResultBlob(null);
  };

  const duplicateCard = (idx: number) => {
    setCards((prev) => {
      const target = prev[idx];
      const copy: PageCard = {
        ...target,
        uid: `dup-${target.sourcePageIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
    setResultBlob(null);
  };

  const deleteCard = (idx: number) => {
    if (cards.length <= 1) {
      alert("최소 1개 이상의 페이지는 남겨두어야 합니다.");
      return;
    }
    setCards((prev) => prev.filter((_, i) => i !== idx));
    setResultBlob(null);
  };

  const reverseOrder = () => {
    setCards((prev) => [...prev].reverse());
    setResultBlob(null);
  };

  const handleSave = async () => {
    if (!file || cards.length === 0) return;

    try {
      setIsProcessing(true);
      setProgress(15);
      const specs = cards.map((c) => ({
        sourcePageIndex: c.sourcePageIndex,
        rotationDelta: c.rotationDelta,
      }));
      const bytes = await organizePdfPages(file, specs, (p) => setProgress(p));
      setResultBlob(bytes);
      setIsProcessing(false);
      downloadBlob(bytes, `organized_${file.name}`);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "PDF 페이지 저장 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const howToSteps = [
    {
      step: 1,
      title: "PDF 문서 업로드",
      desc: "순서를 바꾸거나 불필요한 페이지를 삭제할 PDF를 업로드합니다.",
    },
    {
      step: 2,
      title: "드래그·삭제·회전·복제",
      desc: "썸네일을 마우스로 끌어 순서를 바꾸고, 휴지통(삭제)·회전·복제 버튼으로 자유롭게 편집합니다.",
    },
    {
      step: 3,
      title: "화질 손실 없이 즉시 저장",
      desc: "[정리된 PDF 저장하기]를 누르면 원본 화질 100% 그대로 새 PDF가 저장됩니다.",
    },
  ];

  const faqItems = [
    {
      question: "불필요한 빈 페이지나 표지만 골라 삭제할 수 있나요?",
      answer: "네! 각 페이지 썸네일 우측 상단의 삭제(휴지통) 버튼을 클릭하면 원하는 페이지만 깔끔하게 제거됩니다.",
    },
    {
      question: "페이지 순서를 바꾸거나 삭제하면 글자 화질이 떨어지나요?",
      answer: "아닙니다. pdfpick은 페이지를 이미지로 다시 변환하지 않고 원본 PDF 벡터 구조를 그대로 복사·재배치하므로 화질 저하가 0%입니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <ToolHeader toolKey="organize" tag="드래그 순서변경 · 페이지 삭제 · 복제 · 회전" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12">
        {!file ? (
          <FileDropzone onFilesSelected={handleFileSelected} accept=".pdf,application/pdf" multiple={false} />
        ) : (
          <div className="space-y-6">
            <UploadedFileCard
              file={file}
              pageCount={origPageCount}
              onReset={() => {
                setFile(null);
                setCards([]);
                setResultBlob(null);
              }}
              nextStepTitle={`총 ${origPageCount}페이지 중 현재 ${cards.length}페이지 구성 중`}
              nextStepHint="카드를 드래그해 순서를 바꾸거나 필요 없는 페이지를 삭제한 뒤 저장하세요."
            />

            {/* Toolbar */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-rose-600" />
                <span>
                  최종 출력: <strong className="text-rose-600">{cards.length}페이지</strong>{" "}
                  <span className="text-slate-400">(원본 {origPageCount}p)</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={reverseOrder}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-rose-300 text-xs font-bold text-slate-700 flex items-center gap-1.5"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-rose-600" />
                  <span>페이지 순서 뒤집기</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleFileSelected([file])}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-600 flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>원본대로 되돌리기</span>
                </button>
              </div>
            </div>

            {loadingThumbs && (
              <p className="text-xs text-slate-500 text-center py-8 animate-pulse">
                모든 페이지 미리보기 썸네일을 불러오는 중...
              </p>
            )}

            {/* Draggable Page Cards */}
            {!loadingThumbs && cards.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[540px] overflow-y-auto p-1">
                {cards.map((card, idx) => (
                  <div
                    key={card.uid}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropCard(idx)}
                    className={`rounded-2xl p-3 bg-slate-50 border-2 transition-all flex flex-col cursor-move ${
                      dragIdx === idx
                        ? "border-rose-500 opacity-60 scale-95"
                        : "border-slate-200 hover:border-rose-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        <GripVertical className="w-3.5 h-3.5 text-slate-400" />
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[11px] font-black">
                          {idx + 1}p
                        </span>
                        {card.originalPageNum !== idx + 1 && (
                          <span className="text-[10px] text-slate-400">(원본 {card.originalPageNum})</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCard(idx)}
                        className="p-1 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50"
                        title="이 페이지 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-full aspect-[3/4] rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center p-1.5 mb-2.5">
                      {card.dataUrl ? (
                        <img
                          src={card.dataUrl}
                          alt={`Page ${card.originalPageNum}`}
                          className="max-w-full max-h-full object-contain pointer-events-none transition-transform duration-200"
                          style={{ transform: `rotate(${card.rotationDelta}deg)` }}
                        />
                      ) : (
                        <span className="text-xs font-bold text-slate-400">Page {card.originalPageNum}</span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => rotateCard(idx)}
                        className="py-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1"
                        title="90° 회전"
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>회전</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateCard(idx)}
                        className="py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1"
                        title="이 페이지 복제"
                      >
                        <CopyPlus className="w-3 h-3" />
                        <span>복제</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={handleSave}
                disabled={cards.length === 0}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-black text-base rounded-2xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-all hover:scale-105"
              >
                <LayoutGrid className="w-5 h-5" />
                <span>정리된 {cards.length}페이지 PDF 저장하기</span>
              </button>
            </div>

            {resultBlob && (
              <div className="space-y-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="PDF 페이지 정리가 완료되었습니다!"
                  description={`지정하신 순서·삭제·회전이 반영된 ${cards.length}페이지 PDF가 완성되었습니다.`}
                  actionHint="아래 [정리된 PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
                />
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-emerald-900">정리된 PDF 다운로드 준비 완료</h4>
                      <p className="text-xs text-emerald-700">파일명: organized_{file.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => downloadBlob(resultBlob, `organized_${file.name}`)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 shrink-0 hover:scale-105 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>정리된 PDF 다시 다운로드</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 페이지 정리" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 페이지 정리 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="변경된 페이지 순서와 회전을 무손실로 저장하고 있습니다..."
      />
    </div>
  );
}
