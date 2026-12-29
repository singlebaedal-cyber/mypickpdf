"use client";

import { useEffect, useState } from "react";
import ToolHeader from "@/components/ToolHeader";
import FileDropzone from "@/components/FileDropzone";
import HowToSection from "@/components/HowToSection";
import FaqSection from "@/components/FaqSection";
import AdBanner from "@/components/AdBanner";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import MascotActionNotice from "@/components/MascotActionNotice";
import {
  compressSingleImage,
  zipCompressedImages,
  CompressedImageResult,
  ImageTargetFormat,
} from "@/lib/pdf-image-tools";
import { downloadBlob } from "@/lib/pdf-utils";
import { ImageDown, Download, Archive, Trash2, Plus, TrendingDown } from "lucide-react";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function CompressImagePage() {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<ImageTargetFormat>("image/webp");
  const [quality, setQuality] = useState<number>(0.78);
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [results, setResults] = useState<CompressedImageResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilesSelected = (incoming: File[]) => {
    const valid = incoming.filter((f) => f.type.startsWith("image/") || /\.(jpg|jpeg|png|webp|bmp|gif)$/i.test(f.name));
    setFiles((prev) => [...prev, ...valid]);
    setResults([]);
  };

  const handleCompressAll = async () => {
    if (files.length === 0) return;
    try {
      setIsProcessing(true);
      setProgress(5);
      results.forEach((r) => URL.revokeObjectURL(r.previewUrl));

      const out: CompressedImageResult[] = [];
      for (let i = 0; i < files.length; i++) {
        const res = await compressSingleImage(files[i], { format, quality, maxWidth });
        out.push(res);
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      setResults(out);
      setIsProcessing(false);

      if (out.length === 1) {
        downloadBlob(out[0].blob, out[0].outputName, out[0].mimeType);
      }
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "이미지 압축 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const handleDownloadAllZip = async () => {
    if (results.length === 0) return;
    if (results.length === 1) {
      downloadBlob(results[0].blob, results[0].outputName, results[0].mimeType);
      return;
    }
    const zip = await zipCompressedImages(results);
    downloadBlob(zip, `compressed_images_${results.length}.zip`, "application/zip");
  };

  const totalOrig = results.reduce((acc, r) => acc + r.originalSize, 0);
  const totalComp = results.reduce((acc, r) => acc + r.compressedSize, 0);
  const totalSavedPct = totalOrig > 0 ? Math.max(0, Math.round(((totalOrig - totalComp) / totalOrig) * 100)) : 0;

  const howToSteps = [
    {
      step: 1,
      title: "사진 여러 장 한 번에 업로드",
      desc: "JPG, PNG, WebP 사진을 원하는 만큼 끌어다 놓습니다.",
    },
    {
      step: 2,
      title: "출력 형식·화질·해상도 설정",
      desc: "초경량 WebP, 호환성 높은 JPG, 무손실 PNG 중 선택하고 화질과 최대 가로 크기를 맞춥니다.",
    },
    {
      step: 3,
      title: "즉시 일괄 압축 및 저장",
      desc: "서버 전송 없이 1초 만에 일괄 압축하여 개별 저장 또는 ZIP으로 한 번에 내려받습니다.",
    },
  ];

  const faqItems = [
    {
      question: "WebP 형식으로 변환하면 왜 용량이 크게 줄어드나요?",
      answer:
        "구글이 개발한 WebP 포맷은 동일한 육안 화질에서 JPG 대비 25~35%, PNG 대비 최대 70% 이상 파일 용량을 줄여주어 블로그·쇼핑몰 상세페이지·웹사이트 로딩 속도를 획기적으로 개선합니다.",
    },
    {
      question: "개인 사진이나 신분증 이미지를 압축해도 서버에 남지 않나요?",
      answer: "네! HTML5 브라우저 로컬 캔버스에서 100% 오프라인으로 처리되므로 외부 서버로 단 1바이트도 전송되지 않습니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <ToolHeader toolKey="compress_image" tag="JPG · PNG · WebP 초고속 일괄 압축 & 변환" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12 space-y-6">
        {files.length === 0 ? (
          <FileDropzone
            onFilesSelected={handleFilesSelected}
            accept="image/*,.jpg,.jpeg,.png,.webp"
            multiple={true}
          />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="text-base font-extrabold text-slate-900">
                선택된 이미지 <span className="text-rose-600">{files.length}장</span>
              </div>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5">
                  <Plus className="w-4 h-4" />
                  <span>사진 추가</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      if (e.target.files) handleFilesSelected(Array.from(e.target.files));
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setFiles([]);
                    setResults([]);
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-rose-600"
                >
                  전체 삭제
                </button>
              </div>
            </div>

            {/* Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-2">출력 포맷 변환</label>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { id: "image/webp", label: "WebP (최소용량)" },
                    { id: "image/jpeg", label: "JPG (범용호환)" },
                    { id: "image/png", label: "PNG (투명유지)" },
                    { id: "original", label: "원본 형식 유지" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormat(opt.id as ImageTargetFormat)}
                      className={`py-2 px-2 rounded-xl font-bold border transition-all ${
                        format === opt.id
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label className="font-extrabold text-slate-700">압축 화질 (Quality)</label>
                  <span className="font-mono font-black text-rose-600">{Math.round(quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={0.95}
                  step={0.05}
                  value={quality}
                  disabled={format === "image/png"}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer disabled:opacity-40"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {format === "image/png" ? "PNG는 무손실 포맷입니다 (리사이즈로 용량 절감)." : "75~80%가 화질과 용량의 최적 균형입니다."}
                </p>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-2">최대 가로 크기 (리사이즈)</label>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { val: 0, label: "원본 유지" },
                    { val: 1920, label: "FHD (1920px)" },
                    { val: 1280, label: "웹용 (1280px)" },
                    { val: 800, label: "블로그 (800px)" },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setMaxWidth(opt.val)}
                      className={`py-2 px-2 rounded-xl font-bold border transition-all ${
                        maxWidth === opt.val
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Queued File Pills before compress */}
            {results.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {files.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-2"
                  >
                    <span className="truncate max-w-[180px]">{f.name}</span>
                    <span className="text-[10px] text-slate-400">{formatBytes(f.size)}</span>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={handleCompressAll}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-base rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-105"
              >
                <ImageDown className="w-5 h-5" />
                <span>이미지 {files.length}장 일괄 압축 & 변환 시작</span>
              </button>
            </div>

            {/* Results */}
            {results.length > 0 && (
              <div className="space-y-4 animate-in fade-in">
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <TrendingDown className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-emerald-950 text-base">
                        총 용량 {totalSavedPct}% 절감 완료! ({formatBytes(totalOrig)} ➔ {formatBytes(totalComp)})
                      </h4>
                      <p className="text-xs text-emerald-700">{results.length}장의 이미지 최적화가 완료되었습니다.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadAllZip}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 shrink-0"
                  >
                    {results.length > 1 ? <Archive className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                    <span>{results.length > 1 ? `전체 ${results.length}장 ZIP 다운로드` : "압축 이미지 다운로드"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {results.map((r) => (
                    <div key={r.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                      <img
                        src={r.previewUrl}
                        alt={r.outputName}
                        className="w-16 h-16 rounded-xl object-cover bg-white border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-xs font-extrabold text-slate-900 truncate">{r.outputName}</div>
                        <div className="text-[11px] text-slate-500">
                          {formatBytes(r.originalSize)} ➔ <strong className="text-emerald-700">{formatBytes(r.compressedSize)}</strong>{" "}
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-black text-[10px]">
                            -{r.savedPercent}%
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadBlob(r.blob, r.outputName, r.mimeType)}
                          className="text-[11px] font-bold text-rose-600 hover:underline flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> 개별 저장 ({r.width}×{r.height})
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="이미지 압축 & 포맷 변환" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="이미지 압축 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="이미지들을 고효율 포맷으로 로컬 압축하고 있습니다..."
      />
    </div>
  );
}
