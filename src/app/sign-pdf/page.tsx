"use client";

import { useEffect, useRef, useState } from "react";
import ToolHeader from "@/components/ToolHeader";
import FileDropzone from "@/components/FileDropzone";
import HowToSection from "@/components/HowToSection";
import FaqSection from "@/components/FaqSection";
import AdBanner from "@/components/AdBanner";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import MascotActionNotice from "@/components/MascotActionNotice";
import UploadedFileCard from "@/components/UploadedFileCard";
import { applySignaturesToPdf, SignaturePlacement } from "@/lib/pdf-security";
import { renderPdfThumbnails, downloadBlob, getPDFPageCount } from "@/lib/pdf-utils";
import {
  FileSignature,
  PenTool,
  Type,
  Upload,
  Download,
  CheckCircle,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Sparkles,
  Plus,
} from "lucide-react";

type SigMode = "draw" | "type" | "stamp";

/**
 * Strip white/near-white background from an uploaded stamp/signature photo -> 100% transparent PNG!
 */
async function removeWhiteBackground(dataUrl: string, threshold = 228): Promise<{ pngUrl: string; aspect: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 600;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round((img.naturalWidth || 200) * scale));
      const h = Math.max(1, Math.round((img.naturalHeight || 200) * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return reject(new Error("Canvas unavailable"));

      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;

      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        // Remove near-white / light-gray paper backgrounds while keeping red/blue/black ink vivid
        if (minC >= threshold && maxC - minC < 26) {
          d[i + 3] = 0;
        } else if (minC >= threshold - 24 && maxC - minC < 20) {
          // Soft anti-aliased edge fade
          const factor = (threshold - minC) / 24;
          d[i + 3] = Math.round(d[i + 3] * Math.max(0, Math.min(1, factor)));
        }
      }
      ctx.putImageData(imgData, 0, 0);
      resolve({ pngUrl: canvas.toDataURL("image/png"), aspect: w / Math.max(1, h) });
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

function renderTypedSignaturePng(text: string, color: string, style: "serif" | "cursive"): { pngUrl: string; aspect: number } {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 180;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const font =
    style === "cursive"
      ? `italic 700 68px "Brush Script MT", "Apple Chancery", "Malgun Gothic", "Noto Sans KR", cursive, serif`
      : `700 64px "Batang", "Gungsuh", Georgia, "Noto Serif KR", serif`;

  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text.trim(), canvas.width / 2, canvas.height / 2);

  return { pngUrl: canvas.toDataURL("image/png"), aspect: canvas.width / canvas.height };
}

export default function SignPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [previews, setPreviews] = useState<{ pageNumber: number; dataUrl: string; width: number; height: number }[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);

  // Signature creator state
  const [sigMode, setSigMode] = useState<SigMode>("draw");
  const [penColor, setPenColor] = useState<string>("#0f172a");
  const [typedName, setTypedName] = useState<string>("홍길동");
  const [typedStyle, setTypedStyle] = useState<"serif" | "cursive">("serif");
  const [autoRemoveBg, setAutoRemoveBg] = useState<boolean>(true);
  const [savedStamps, setSavedStamps] = useState<{ id: string; pngUrl: string; aspect: number }[]>([]);

  // Placed signatures on PDF pages
  const [placements, setPlacements] = useState<SignaturePlacement[]>([]);
  const [activePlacementId, setActivePlacementId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [signedBlob, setSignedBlob] = useState<Uint8Array | null>(null);

  const padRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const hasDrawnRef = useRef<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Load locally saved signatures/stamps from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("pdfpick_saved_signatures_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedStamps(parsed.slice(0, 6));
      }
    } catch {
      // ignore
    }
  }, []);

  const persistStamp = (pngUrl: string, aspect: number) => {
    setSavedStamps((prev) => {
      const next = [{ id: `s-${Date.now()}`, pngUrl, aspect }, ...prev].slice(0, 6);
      try {
        localStorage.setItem("pdfpick_saved_signatures_v1", JSON.stringify(next));
      } catch {
        // ignore quota
      }
      return next;
    });
  };

  const handleFileSelected = async (files: File[]) => {
    const pdf = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdf) return;
    setFile(pdf);
    setSignedBlob(null);
    setPlacements([]);
    setCurrentIdx(0);
    setPreviews([]);

    try {
      const count = await getPDFPageCount(pdf);
      setPageCount(count);
      const thumbs = await renderPdfThumbnails(pdf, { maxWidth: 680, maxPages: 30 });
      setPreviews(thumbs);
    } catch (err) {
      console.error(err);
    }
  };

  // Signature pad pointer handlers
  const getPadPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPadDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext("2d")!;
    const pos = getPadPos(e);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    isDrawingRef.current = true;
    hasDrawnRef.current = true;
  };

  const onPadMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !padRef.current) return;
    const ctx = padRef.current.getContext("2d")!;
    const pos = getPadPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const onPadUp = () => {
    isDrawingRef.current = false;
  };

  const clearPad = () => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnRef.current = false;
  };

  const placeSignatureOnPage = (pngUrl: string, aspect: number) => {
    const activePreview = previews[currentIdx];
    const pageAspect = activePreview ? activePreview.width / Math.max(1, activePreview.height) : 0.707;
    const widthPct = aspect < 1.35 ? 0.14 : 0.24; // square stamp vs wide handwritten signature
    const heightPct = Math.min(0.35, (widthPct * pageAspect) / Math.max(0.2, aspect));

    const newItem: SignaturePlacement = {
      id: `place-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pageIndex: currentIdx,
      xPct: 0.65,
      yPct: 0.76,
      widthPct,
      heightPct,
      dataUrl: pngUrl,
    };
    setPlacements((prev) => [...prev, newItem]);
    setActivePlacementId(newItem.id);
    setSignedBlob(null);
  };

  const handleAddDrawnSignature = () => {
    const canvas = padRef.current;
    if (!canvas || !hasDrawnRef.current) {
      alert("먼저 서명 패드에 마우스나 손가락으로 서명을 그려주세요.");
      return;
    }
    const pngUrl = canvas.toDataURL("image/png");
    const aspect = canvas.width / canvas.height;
    persistStamp(pngUrl, aspect);
    placeSignatureOnPage(pngUrl, aspect);
  };

  const handleAddTypedSignature = () => {
    if (!typedName.trim()) {
      alert("서명할 이름 또는 문구를 입력해 주세요.");
      return;
    }
    const { pngUrl, aspect } = renderTypedSignaturePng(typedName, penColor, typedStyle);
    persistStamp(pngUrl, aspect);
    placeSignatureOnPage(pngUrl, aspect);
  };

  const handleStampFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const imgFile = e.target.files?.[0];
    if (!imgFile) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const rawUrl = String(reader.result || "");
      try {
        if (autoRemoveBg) {
          const { pngUrl, aspect } = await removeWhiteBackground(rawUrl);
          persistStamp(pngUrl, aspect);
          placeSignatureOnPage(pngUrl, aspect);
        } else {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas");
            c.width = img.naturalWidth || 200;
            c.height = img.naturalHeight || 200;
            c.getContext("2d")!.drawImage(img, 0, 0);
            const pngUrl = c.toDataURL("image/png");
            const aspect = c.width / Math.max(1, c.height);
            persistStamp(pngUrl, aspect);
            placeSignatureOnPage(pngUrl, aspect);
          };
          img.src = rawUrl;
        }
      } catch (err) {
        console.error(err);
        alert("도장 이미지를 처리하는 중 오류가 발생했습니다.");
      }
    };
    reader.readAsDataURL(imgFile);
    e.target.value = "";
  };

  // Drag placement over stage
  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const curX = (e.clientX - rect.left) / rect.width;
    const curY = (e.clientY - rect.top) / rect.height;

    setPlacements((prev) =>
      prev.map((p) => {
        if (p.id !== draggingId) return p;
        const nx = Math.max(0, Math.min(1 - p.widthPct, curX - dragOffset.x));
        const ny = Math.max(0, Math.min(1 - p.heightPct, curY - dragOffset.y));
        return { ...p, xPct: nx, yPct: ny };
      })
    );
  };

  const onStagePointerUp = () => {
    setDraggingId(null);
  };

  const resizeActivePlacement = (newWidthPct: number) => {
    if (!activePlacementId) return;
    setPlacements((prev) =>
      prev.map((p) => {
        if (p.id !== activePlacementId) return p;
        const ratio = p.heightPct / Math.max(0.01, p.widthPct);
        return { ...p, widthPct: newWidthPct, heightPct: newWidthPct * ratio };
      })
    );
    setSignedBlob(null);
  };

  const handleSaveSignedPdf = async () => {
    if (!file || placements.length === 0) {
      alert("문서 위에 서명 또는 도장을 1개 이상 배치해 주세요.");
      return;
    }

    try {
      setIsProcessing(true);
      setProgress(15);
      const bytes = await applySignaturesToPdf(file, placements, (p) => setProgress(p));
      setSignedBlob(bytes);
      setIsProcessing(false);
      downloadBlob(bytes, `signed_${file.name}`);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "전자서명 PDF 저장 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const activePreview = previews[currentIdx];
  const currentPagePlacements = placements.filter((p) => p.pageIndex === currentIdx);
  const activePlacement = placements.find((p) => p.id === activePlacementId);

  const howToSteps = [
    {
      step: 1,
      title: "계약서·동의서 PDF 업로드",
      desc: "서명이나 회사 도장(직인)을 날인할 PDF 문서를 불러옵니다.",
    },
    {
      step: 2,
      title: "서명 그리기 · 텍스트 서명 · 투명 도장 추가",
      desc: "손글씨 서명을 그리거나, 흰 종이에 찍은 도장 사진을 올리면 배경을 자동으로 투명하게 지워줍니다.",
    },
    {
      step: 3,
      title: "원하는 위치로 드래그 후 저장",
      desc: "계약서 (인) 위치로 서명·도장을 끌어 크기 조절 후 화질 손실 없이 즉시 저장합니다.",
    },
  ];

  const faqItems = [
    {
      question: "흰 종이에 찍은 빨간 회사 도장 사진도 배경이 투명해지나요?",
      answer:
        "네! [도장 이미지] 탭에서 '흰 배경 자동 투명화' 옵션이 켜져 있으면 도장 주변의 흰색 종이 배경만 자동으로 제거해 계약서 글자 위로 빨간 인주만 선명하게 겹쳐 찍힙니다.",
    },
    {
      question: "내 서명과 법인도장 이미지가 서버에 저장되나요?",
      answer:
        "절대 저장되지 않습니다! 모든 서명·도장 날인과 최근 서명 보관 기능은 100% 내 브라우저 로컬 메모리와 브라우저 저장소에서만 작동합니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <ToolHeader toolKey="sign" tag="손글씨 서명 · 투명 도장 배경 자동제거" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12 space-y-6">
        {!file ? (
          <FileDropzone onFilesSelected={handleFileSelected} accept=".pdf,application/pdf" multiple={false} />
        ) : (
          <div className="space-y-6">
            <UploadedFileCard
              file={file}
              pageCount={pageCount}
              onReset={() => {
                setFile(null);
                setPreviews([]);
                setPlacements([]);
                setSignedBlob(null);
              }}
              nextStepTitle="서명·도장을 날인할 PDF 문서가 준비되었습니다!"
              nextStepHint="오른쪽에서 서명·도장을 만들어 문서에 추가한 뒤 원하는 위치로 드래그하세요."
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Interactive Document Stage */}
              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col items-center space-y-4">
                <div className="w-full flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>서명을 드래그해 정확한 위치에 맞추세요 (배치됨: {placements.length}개)</span>
                  {previews.length > 1 && (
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
                        {currentIdx + 1} / {previews.length}
                      </span>
                      <button
                        type="button"
                        disabled={currentIdx >= previews.length - 1}
                        onClick={() => setCurrentIdx((i) => Math.min(previews.length - 1, i + 1))}
                        className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {activePreview ? (
                  <div
                    ref={stageRef}
                    onPointerMove={onStagePointerMove}
                    onPointerUp={onStagePointerUp}
                    onPointerLeave={onStagePointerUp}
                    className="relative inline-block max-w-full rounded-xl shadow-lg bg-white overflow-hidden select-none touch-none"
                  >
                    <img
                      src={activePreview.dataUrl}
                      alt={`Page ${activePreview.pageNumber}`}
                      className="block max-h-[600px] w-auto pointer-events-none"
                    />

                    {currentPagePlacements.map((p) => {
                      const isActive = p.id === activePlacementId;
                      return (
                        <div
                          key={p.id}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            if (!stageRef.current) return;
                            const rect = stageRef.current.getBoundingClientRect();
                            const clickX = (e.clientX - rect.left) / rect.width;
                            const clickY = (e.clientY - rect.top) / rect.height;
                            setActivePlacementId(p.id);
                            setDraggingId(p.id);
                            setDragOffset({ x: clickX - p.xPct, y: clickY - p.yPct });
                          }}
                          style={{
                            left: `${p.xPct * 100}%`,
                            top: `${p.yPct * 100}%`,
                            width: `${p.widthPct * 100}%`,
                            height: `${p.heightPct * 100}%`,
                          }}
                          className={`absolute cursor-move rounded transition-shadow ${
                            isActive
                              ? "ring-2 ring-rose-500 bg-rose-50/20 shadow-md"
                              : "hover:ring-2 hover:ring-rose-300"
                          }`}
                        >
                          <img src={p.dataUrl} alt="signature" className="w-full h-full object-contain pointer-events-none" />
                          {isActive && (
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={() => {
                                setPlacements((prev) => prev.filter((item) => item.id !== p.id));
                                setActivePlacementId(null);
                              }}
                              className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md hover:bg-rose-700"
                              title="서명 삭제"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-24 text-xs text-slate-400 animate-pulse">PDF 페이지를 렌더링하는 중...</div>
                )}

                {activePlacement && (
                  <div className="w-full p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-3 text-xs">
                    <span className="font-bold text-slate-700 shrink-0">선택한 서명 크기:</span>
                    <input
                      type="range"
                      min={0.08}
                      max={0.5}
                      step={0.01}
                      value={activePlacement.widthPct}
                      onChange={(e) => resizeActivePlacement(Number(e.target.value))}
                      className="flex-1 accent-rose-600 cursor-pointer"
                    />
                    <span className="font-mono font-bold text-rose-600">{Math.round(activePlacement.widthPct * 100)}%</span>
                  </div>
                )}
              </div>

              {/* Right: Signature / Stamp Creator Panel */}
              <div className="lg:col-span-5 space-y-5 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/70 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setSigMode("draw")}
                    className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                      sigMode === "draw" ? "bg-white text-rose-600 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>직접 그리기</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigMode("type")}
                    className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                      sigMode === "type" ? "bg-white text-rose-600 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    <Type className="w-3.5 h-3.5" />
                    <span>이름 서명</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigMode("stamp")}
                    className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                      sigMode === "stamp" ? "bg-white text-rose-600 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>투명 도장</span>
                  </button>
                </div>

                {sigMode === "draw" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-600">펜 색상:</span>
                        {[
                          { c: "#0f172a", label: "검정" },
                          { c: "#1d4ed8", label: "파랑" },
                          { c: "#dc2626", label: "빨강" },
                        ].map((item) => (
                          <button
                            key={item.c}
                            type="button"
                            onClick={() => setPenColor(item.c)}
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                              penColor === item.c ? "border-rose-500 bg-rose-50 text-rose-700" : "border-slate-200 bg-white"
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={clearPad}
                        className="text-slate-500 hover:text-rose-600 font-bold flex items-center gap-1"
                      >
                        <Eraser className="w-3.5 h-3.5" /> 지우기
                      </button>
                    </div>
                    <canvas
                      ref={padRef}
                      width={520}
                      height={180}
                      onPointerDown={onPadDown}
                      onPointerMove={onPadMove}
                      onPointerUp={onPadUp}
                      onPointerLeave={onPadUp}
                      className="w-full h-36 rounded-xl bg-white border-2 border-dashed border-slate-300 cursor-crosshair touch-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddDrawnSignature}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>그린 서명을 문서에 배치하기</span>
                    </button>
                  </div>
                )}

                {sigMode === "type" && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={typedName}
                      onChange={(e) => setTypedName(e.target.value)}
                      placeholder="서명할 이름 입력 (예: 홍길동)"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-900"
                    />
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setTypedStyle("serif")}
                        className={`py-2 rounded-xl border font-bold ${
                          typedStyle === "serif" ? "bg-rose-50 border-rose-500 text-rose-700" : "bg-white border-slate-200"
                        }`}
                      >
                        정자체 (명조·궁서)
                      </button>
                      <button
                        type="button"
                        onClick={() => setTypedStyle("cursive")}
                        className={`py-2 rounded-xl border font-bold ${
                          typedStyle === "cursive" ? "bg-rose-50 border-rose-500 text-rose-700" : "bg-white border-slate-200"
                        }`}
                      >
                        필기체 스타일
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddTypedSignature}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>텍스트 서명 문서에 배치하기</span>
                    </button>
                  </div>
                )}

                {sigMode === "stamp" && (
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 p-3 rounded-xl bg-white border border-emerald-200 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoRemoveBg}
                        onChange={(e) => setAutoRemoveBg(e.target.checked)}
                        className="w-4 h-4 rounded text-rose-600"
                      />
                      <div>
                        <span className="font-extrabold text-slate-900 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                          흰 종이 배경 자동 투명화 (도장·직인 추천!)
                        </span>
                        <p className="text-[11px] text-slate-500">흰 바탕을 자동 제거해 빨간 도장만 깔끔하게 찍습니다.</p>
                      </div>
                    </label>
                    <label className="w-full py-6 px-4 rounded-xl bg-white hover:bg-rose-50/40 border-2 border-dashed border-rose-300 flex flex-col items-center justify-center gap-1.5 cursor-pointer text-xs font-bold text-rose-700">
                      <Upload className="w-5 h-5" />
                      <span>도장·직인·서명 이미지 선택 (JPG/PNG)</span>
                      <input type="file" accept="image/*" onChange={handleStampFileUpload} className="hidden" />
                    </label>
                  </div>
                )}

                {/* Saved Signatures / Stamps Quick Reuse */}
                {savedStamps.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-200">
                    <span className="text-[11px] font-extrabold text-slate-600 block">
                      최근 사용한 내 서명·도장 (클릭해 바로 재사용)
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {savedStamps.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => placeSignatureOnPage(s.pngUrl, s.aspect)}
                          className="p-2 rounded-xl bg-white border border-slate-200 hover:border-rose-400 h-14 flex items-center justify-center"
                        >
                          <img src={s.pngUrl} alt="saved" className="max-h-full max-w-full object-contain" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={handleSaveSignedPdf}
                  disabled={placements.length === 0}
                  className="w-full py-4 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-base rounded-2xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                >
                  <FileSignature className="w-5 h-5" />
                  <span>서명된 PDF 저장 & 다운로드 ({placements.length}개)</span>
                </button>
              </div>
            </div>

            {signedBlob && (
              <div className="space-y-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="PDF 전자서명·도장 날인이 완료되었습니다!"
                  description="서명이 깔끔하게 합성된 PDF 문서가 완성되었습니다."
                  actionHint="아래 [서명 PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
                />
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-emerald-900">서명된 PDF 다운로드 준비 완료</h4>
                      <p className="text-xs text-emerald-700">파일명: signed_{file.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => downloadBlob(signedBlob, `signed_${file.name}`)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>서명 PDF 다시 다운로드</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 전자서명·도장 찍기" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 전자서명 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="서명과 투명 도장을 PDF에 정밀 합성하고 있습니다..."
      />
    </div>
  );
}
