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
import {
  extractEmbeddedImagesFromPdf,
  zipExtractedImages,
  ExtractedPdfImage,
} from "@/lib/pdf-image-tools";
import { downloadBlob, getPDFPageCount } from "@/lib/pdf-utils";
import { Images, Download, Archive, RefreshCw, Sparkles } from "lucide-react";

export default function ExtractImagesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [minDimension, setMinDimension] = useState<number>(64);
  const [images, setImages] = useState<ExtractedPdfImage[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileSelected = async (files: File[]) => {
    const pdf = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdf) return;
    setFile(pdf);
    setImages(null);
    try {
      const count = await getPDFPageCount(pdf);
      setPageCount(count);
    } catch {
      setPageCount(0);
    }
  };

  const handleExtract = async () => {
    if (!file) return;
    try {
      setIsProcessing(true);
      setProgress(10);
      const found = await extractEmbeddedImagesFromPdf(file, { minDimension }, (p) => setProgress(p));
      setImages(found);
      setIsProcessing(false);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "PDF 내장 이미지를 추출하는 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const handleDownloadAllZip = async () => {
    if (!images || images.length === 0 || !file) return;
    const zipBlob = await zipExtractedImages(images);
    downloadBlob(zipBlob, `${file.name.replace(/\.[^/.]+$/, "")}_extracted_images.zip`, "application/zip");
  };

  const howToSteps = [
    {
      step: 1,
      title: "PDF 문서 업로드",
      desc: "안에 들어 있는 사진·제품 이미지·도표 원본을 꺼내고 싶은 PDF를 업로드합니다.",
    },
    {
      step: 2,
      title: "내장 이미지 자동 스캔",
      desc: "중복된 머리글 로고나 작은 장식 픽셀은 자동 필터링하고 원본 해상도 사진만 추출합니다.",
    },
    {
      step: 3,
      title: "개별 저장 또는 ZIP 일괄 다운로드",
      desc: "미리보기 갤러리에서 필요한 사진만 골라 저장하거나 전체를 ZIP으로 한 번에 받으세요.",
    },
  ];

  const faqItems = [
    {
      question: "PDF → JPG 변환과 무엇이 다른가요?",
      answer:
        "[PDF → JPG 변환]은 PDF 각 페이지 전체를 스크린샷처럼 저장하는 기능이며, [PDF 이미지 추출]은 문서 본문 속에 삽입된 사진·그림 원본 파일만 쏙 뽑아내는 기능입니다.",
    },
    {
      question: "이미지가 하나도 안 나온다면 왜 그런가요?",
      answer:
        "문서 내 그림이 픽셀 사진이 아니라 벡터 도형(선·글자)으로만 그려져 있거나 최소 크기 필터보다 작을 수 있습니다. 최소 크기 필터를 16px로 낮추거나 [PDF → 이미지 변환] 도구를 이용해 보세요.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <ToolHeader toolKey="extract_images" tag="PDF 본문 속 원본 사진만 쏙 추출" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12 space-y-6">
        {!file ? (
          <FileDropzone onFilesSelected={handleFileSelected} accept=".pdf,application/pdf" multiple={false} />
        ) : (
          <div className="space-y-6">
            <UploadedFileCard
              file={file}
              pageCount={pageCount || undefined}
              onReset={() => {
                setFile(null);
                setImages(null);
              }}
              nextStepTitle="원본 사진을 스캔할 PDF 문서가 준비되었습니다!"
              nextStepHint="최소 크기 필터를 확인한 뒤 [PDF 속 이미지 추출 시작] 버튼을 눌러주세요."
            />

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700 block">
                  작은 아이콘/장식 자동 제외 필터 (최소 가로·세로 크기)
                </label>
                <div className="flex flex-wrap gap-2 text-xs">
                  {[
                    { val: 16, label: "모든 이미지 (16px+)" },
                    { val: 64, label: "일반 사진·표 (64px+ 권장)" },
                    { val: 150, label: "큰 사진만 (150px+)" },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setMinDimension(opt.val)}
                      className={`px-3 py-1.5 rounded-xl font-bold border transition-all ${
                        minDimension === opt.val
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleExtract}
                className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white font-black text-sm rounded-xl shadow-md flex items-center justify-center gap-2 shrink-0 transition-all hover:scale-105"
              >
                <Images className="w-4 h-4" />
                <span>PDF 속 이미지 추출 시작</span>
              </button>
            </div>

            {images !== null && (
              <div className="space-y-4 animate-in fade-in">
                {images.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-2">
                    <Sparkles className="w-8 h-8 text-amber-500 mx-auto" />
                    <h4 className="font-extrabold text-slate-900">추출할 내장 비트맵 이미지가 발견되지 않았습니다</h4>
                    <p className="text-xs text-slate-600">
                      벡터 텍스트·도형만으로 구성된 PDF이거나 사진 크기가 작을 수 있습니다. 필터를 [16px+]로 낮춰 다시 시도해 보세요.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="text-sm font-extrabold text-emerald-950">
                        총 <span className="text-emerald-700">{images.length}장</span>의 내장 원본 이미지를 추출했습니다!
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadAllZip}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1.5"
                      >
                        <Archive className="w-4 h-4" />
                        <span>전체 {images.length}장 ZIP 일괄 다운로드</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[560px] overflow-y-auto p-1">
                      {images.map((img) => (
                        <div
                          key={img.id}
                          className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">P.{img.pageNumber}</span>
                            <span>
                              {img.width}×{img.height}
                            </span>
                          </div>
                          <div className="aspect-square rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-1">
                            <img src={img.dataUrl} alt={img.filename} className="max-w-full max-h-full object-contain" />
                          </div>
                          <button
                            type="button"
                            onClick={() => downloadBlob(img.blob, img.filename, "image/png")}
                            className="w-full py-2 rounded-xl bg-white hover:bg-rose-600 hover:text-white text-slate-700 border border-slate-200 font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PNG 저장 ({(img.sizeBytes / 1024).toFixed(0)} KB)</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 이미지 추출" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 이미지 추출 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="PDF 내부 스트림에서 원본 이미지를 정밀 추출하고 있습니다..."
      />
    </div>
  );
}
