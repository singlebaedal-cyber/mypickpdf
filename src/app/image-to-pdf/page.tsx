"use client";

import { useEffect, useState } from "react";
import ToolHeader from "@/components/ToolHeader";
import FileDropzone from "@/components/FileDropzone";
import HowToSection from "@/components/HowToSection";
import FaqSection from "@/components/FaqSection";
import DeepGuideSection from "@/components/DeepGuideSection";
import AdBanner from "@/components/AdBanner";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import MascotActionNotice from "@/components/MascotActionNotice";
import { imagesToPDF, downloadBlob } from "@/lib/pdf-utils";
import { Image as ImageIcon, Download, Trash2, Plus, ArrowUp, ArrowDown, GripVertical } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { getToolContent } from "@/lib/tool-content-data";

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

export default function ImageToPdfPage() {
  const { lang } = useLanguage();
  getToolContent("image-to-pdf", lang);

  const [items, setItems] = useState<ImageItem[]>([]);
  const [orientation, setOrientation] = useState<"auto" | "portrait" | "landscape">("auto");
  const [pageSize, setPageSize] = useState<"a4" | "fit">("a4");
  const [marginMm, setMarginMm] = useState<number>(10);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pdfBlob, setPdfBlob] = useState<Uint8Array | null>(null);

  useEffect(() => {
    return () => {
      items.forEach((it) => URL.revokeObjectURL(it.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImagesSelected = (newFiles: File[]) => {
    const validImages = newFiles.filter((f) => f.type.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(f.name));
    const wrapped: ImageItem[] = validImages.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setItems((prev) => [...prev, ...wrapped]);
    setPdfBlob(null);
  };

  const removeImage = (index: number) => {
    const target = items[index];
    if (target) URL.revokeObjectURL(target.previewUrl);
    setItems(items.filter((_, i) => i !== index));
    setPdfBlob(null);
  };

  const clearAll = () => {
    items.forEach((it) => URL.revokeObjectURL(it.previewUrl));
    setItems([]);
    setPdfBlob(null);
  };

  const moveImage = (index: number, direction: "up" | "down") => {
    const next = [...items];
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
  };

  const handleCardDrop = (dropIdx: number) => {
    if (dragIdx === null || dragIdx === dropIdx) {
      setDragIdx(null);
      return;
    }
    const next = [...items];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(dropIdx, 0, moved);
    setItems(next);
    setDragIdx(null);
  };

  const handleConvert = async () => {
    if (items.length === 0) return;

    try {
      setIsProcessing(true);
      setProgress(10);

      const result = await imagesToPDF(
        items.map((it) => it.file),
        { orientation, pageSize, marginMm },
        (p) => setProgress(p)
      );
      setPdfBlob(result);
      setIsProcessing(false);

      downloadBlob(result, `images_to_pdf_${Date.now()}.pdf`);
    } catch (err) {
      console.error(err);
      alert("이미지를 PDF로 변환하는 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <ToolHeader toolKey="img_to_pdf" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12">
        {items.length === 0 ? (
          <FileDropzone
            onFilesSelected={handleImagesSelected}
            accept="image/*,.jpg,.jpeg,.png,.webp"
            multiple={true}
          />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span>선택된 이미지 ({items.length}장)</span>
                  <span className="text-xs font-normal text-slate-500">드래그하거나 화살표로 순서를 바꿀 수 있습니다.</span>
                </h3>
              </div>

              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors shrink-0">
                <Plus className="w-4 h-4" />
                <span>사진 더 추가</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    if (e.target.files) handleImagesSelected(Array.from(e.target.files));
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>
            </div>

            {/* Pro Layout Options (Page Size, Orientation, Margin) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-2">용지 규격</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: "a4", label: "A4 표준 문서" },
                    { id: "fit", label: "원본 사진 맞춤" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPageSize(opt.id as "a4" | "fit")}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                        pageSize === opt.id
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-2">용지 방향</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "auto", label: "자동(추천)" },
                    { id: "portrait", label: "세로" },
                    { id: "landscape", label: "가로" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={pageSize === "fit"}
                      onClick={() => setOrientation(opt.id as any)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all disabled:opacity-40 ${
                        orientation === opt.id
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-2">여백 (Margin)</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { val: 0, label: "없음 (꽉차게)" },
                    { val: 10, label: "좁게 (10mm)" },
                    { val: 20, label: "문서 (20mm)" },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      disabled={pageSize === "fit"}
                      onClick={() => setMarginMm(opt.val)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all disabled:opacity-40 ${
                        marginMm === opt.val
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {!pdfBlob && (
              <MascotActionNotice
                mood="ready"
                title={`사진 ${items.length}장이 준비되었습니다!`}
                description="썸네일을 드래그해 순서를 맞추고 용지 규격·여백을 선택한 뒤 [PDF로 변환 시작] 버튼을 눌러주세요."
                actionHint="설정 확인 후 [PDF로 변환 시작] 클릭"
              />
            )}

            {/* Thumbnail Grid with Drag & Drop Reorder */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[500px] overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleCardDrop(idx)}
                  className={`p-3 rounded-2xl bg-slate-50 border-2 transition-all flex flex-col justify-between cursor-move ${
                    dragIdx === idx ? "border-rose-400 opacity-60 scale-95" : "border-slate-200/80 hover:border-rose-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="w-3.5 h-3.5 text-slate-400" />
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 font-black text-[11px]">
                        {idx + 1}페이지
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="p-1 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50"
                      title="삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="aspect-[4/3] w-full rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center mb-2">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="max-w-full max-h-full object-contain pointer-events-none"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-800 truncate">{item.file.name}</div>
                      <div className="text-[10px] text-slate-400">{(item.file.size / 1024).toFixed(0)} KB</div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, "up")}
                        disabled={idx === 0}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20"
                        title="앞으로"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, "down")}
                        disabled={idx === items.length - 1}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20"
                        title="뒤로"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                onClick={clearAll}
                className="text-xs font-semibold text-slate-400 hover:text-rose-600 transition-colors"
              >
                전체 삭제
              </button>

              <button
                onClick={handleConvert}
                className="w-full sm:w-auto px-10 py-4 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-rose-600/30 hover:shadow-xl hover:shadow-rose-600/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                <ImageIcon className="w-5 h-5" />
                <span>PDF로 변환 시작</span>
              </button>
            </div>

            {pdfBlob && (
              <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="이미지가 고화질 PDF로 변환 완료되었습니다!"
                  description="선택한 용지 규격과 여백에 맞춘 고화질 PDF가 완성되었습니다. 아래 다운로드 버튼을 눌러 저장하세요!"
                  actionHint="[PDF 다시 다운로드] 버튼을 클릭하세요"
                  className="border-0 bg-transparent p-0 flex-1 shadow-none"
                />
                <button
                  onClick={() => downloadBlob(pdfBlob, `converted_images_${Date.now()}.pdf`)}
                  className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-2 shrink-0 hover:scale-105 transition-transform"
                >
                  <Download className="w-4 h-4" />
                  <span>PDF 다시 다운로드</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolSlug="image-to-pdf" />
      <DeepGuideSection toolSlug="image-to-pdf" />
      <AdBanner format="responsive" />
      <FaqSection toolSlug="image-to-pdf" />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="이미지들을 고화질 PDF 문서로 패키징하고 있습니다..."
      />
    </div>
  );
}
