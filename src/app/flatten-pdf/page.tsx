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
import { flattenPdfDocument } from "@/lib/pdf-security";
import { downloadBlob, getPDFPageCount } from "@/lib/pdf-utils";
import { Layers, Download, CheckCircle, ShieldAlert, FileCheck } from "lucide-react";

export default function FlattenPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [mode, setMode] = useState<"full-raster" | "form-only">("full-raster");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [flattenedBlob, setFlattenedBlob] = useState<Uint8Array | null>(null);

  const handleFileSelected = async (files: File[]) => {
    const pdf = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdf) return;
    setFile(pdf);
    setFlattenedBlob(null);
    try {
      const count = await getPDFPageCount(pdf);
      setPageCount(count);
    } catch {
      setPageCount(0);
    }
  };

  const handleFlatten = async () => {
    if (!file) return;
    try {
      setIsProcessing(true);
      setProgress(10);
      const bytes = await flattenPdfDocument(file, mode, (p) => setProgress(p));
      setFlattenedBlob(bytes);
      setIsProcessing(false);
      downloadBlob(bytes, `flattened_${file.name}`);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "PDF 평탄화 처리 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const howToSteps = [
    {
      step: 1,
      title: "PDF 업로드",
      desc: "입력 양식, 서명, 도장, 주민번호 가리기(화이트아웃)가 포함된 PDF를 선택합니다.",
    },
    {
      step: 2,
      title: "평탄화 강도 선택",
      desc: "완전 수정·복구 불가 고정(고화질 래스터 평탄화) 또는 입력 양식만 벡터 고정 중 선택합니다.",
    },
    {
      step: 3,
      title: "고정된 최종 PDF 저장",
      desc: "어느 기기·프린터에서 열어도 레이아웃이 틀어지거나 수정되지 않는 안전한 PDF를 내려받습니다.",
    },
  ];

  const faqItems = [
    {
      question: "PDF 평탄화(Flatten)는 언제 꼭 필요한가요?",
      answer:
        "① 주민등록번호·계좌번호를 가린 뒤 상대방이 가림 박스를 지우지 못하게 영구 고정할 때, ② 계약서 서명·도장 및 입력 양식(체크박스·기입란)이 인쇄 시 사라지거나 수정되는 것을 방지할 때 필수입니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <ToolHeader toolKey="flatten" tag="개인정보 가리기 영구 고정 · 양식/서명 수정 차단" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12">
        {!file ? (
          <FileDropzone onFilesSelected={handleFileSelected} accept=".pdf,application/pdf" multiple={false} />
        ) : (
          <div className="space-y-6">
            <UploadedFileCard
              file={file}
              pageCount={pageCount || undefined}
              onReset={() => {
                setFile(null);
                setFlattenedBlob(null);
              }}
              nextStepTitle="평탄화할 PDF 문서가 준비되었습니다!"
              nextStepHint="목적에 맞는 평탄화 모드를 선택한 뒤 [PDF 평탄화 시작]을 눌러주세요."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setMode("full-raster")}
                className={`p-5 rounded-2xl border-2 text-left transition-all space-y-1.5 ${
                  mode === "full-raster"
                    ? "border-rose-500 bg-rose-50/50 ring-2 ring-rose-200"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>완전 보안 평탄화 (추천 · 수정·복구 100% 차단)</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  모든 레이어(양식·서명·도장·가리기 박스·글자)를 2배 고해상도 단일 이미지 레이어로 합쳐 개인정보 가림 해제나 텍스트 변조를 원천 차단합니다.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("form-only")}
                className={`p-5 rounded-2xl border-2 text-left transition-all space-y-1.5 ${
                  mode === "form-only"
                    ? "border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-200"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900">
                  <FileCheck className="w-4 h-4 text-indigo-600" />
                  <span>입력 양식(AcroForm)만 벡터 평탄화</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  PDF 양식 입력 필드(기입란·체크박스)만 수정 불가 텍스트로 고정하면서 본문 글자 검색과 초소형 용량은 그대로 유지합니다.
                </p>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleFlatten}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-700 hover:to-indigo-700 text-white font-black text-base rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-105"
              >
                <Layers className="w-5 h-5" />
                <span>PDF 평탄화 시작 & 다운로드</span>
              </button>
            </div>

            {flattenedBlob && (
              <div className="space-y-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="PDF 평탄화 고정이 완료되었습니다!"
                  description="양식·서명·가리기 레이어가 안전하게 단일 고정된 PDF가 생성되었습니다."
                  actionHint="아래 [평탄화 PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
                />
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-emerald-900">평탄화 PDF 다운로드 준비 완료</h4>
                      <p className="text-xs text-emerald-700">파일명: flattened_{file.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => downloadBlob(flattenedBlob, `flattened_${file.name}`)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>평탄화 PDF 다시 다운로드</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 평탄화(Flatten)" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 평탄화 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="PDF 레이어와 양식을 단일 고정 평탄화하고 있습니다..."
      />
    </div>
  );
}
