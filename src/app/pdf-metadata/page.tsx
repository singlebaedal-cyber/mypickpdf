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
import { inspectPdfMetadata, updatePdfMetadata } from "@/lib/pdf-security";
import { downloadBlob } from "@/lib/pdf-utils";
import { FileCode2, Download, CheckCircle, ShieldOff, Save } from "lucide-react";

export default function PdfMetadataPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [subject, setSubject] = useState("");
  const [keywords, setKeywords] = useState("");
  const [creator, setCreator] = useState("");
  const [producer, setProducer] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultBlob, setResultBlob] = useState<Uint8Array | null>(null);
  const [lastAction, setLastAction] = useState<"edit" | "strip">("edit");

  const handleFileSelected = async (files: File[]) => {
    const pdf = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdf) return;
    setFile(pdf);
    setResultBlob(null);
    try {
      const meta = await inspectPdfMetadata(pdf);
      setPageCount(meta.pageCount);
      setTitle(meta.title);
      setAuthor(meta.author);
      setSubject(meta.subject);
      setKeywords(meta.keywords);
      setCreator(meta.creator);
      setProducer(meta.producer);
    } catch (err) {
      console.error(err);
      alert("PDF 메타데이터를 불러오는 중 오류가 발생했습니다.");
    }
  };

  const handleSave = async (stripAll: boolean) => {
    if (!file) return;
    try {
      setIsProcessing(true);
      setProgress(20);
      setLastAction(stripAll ? "strip" : "edit");

      const bytes = await updatePdfMetadata(
        file,
        { title, author, subject, keywords, creator, producer },
        { stripAll },
        (p) => setProgress(p)
      );
      if (stripAll) {
        setTitle("");
        setAuthor("");
        setSubject("");
        setKeywords("");
        setCreator("");
        setProducer("");
      }
      setResultBlob(bytes);
      setIsProcessing(false);
      downloadBlob(bytes, `${stripAll ? "clean_meta_" : "meta_"}${file.name}`);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "메타데이터 저장 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const howToSteps = [
    {
      step: 1,
      title: "PDF 업로드 및 숨겨진 정보 확인",
      desc: "PDF 파일 내부에 숨어 있는 작성자(PC 사용자명), 제작 프로그램, 제목·키워드를 즉시 조회합니다.",
    },
    {
      step: 2,
      title: "메타데이터 수정 또는 완전 삭제",
      desc: "원하는 제목·작성자로 수정하거나, 블라인드 제출용 [개인정보 메타데이터 완전 삭제]를 클릭합니다.",
    },
    {
      step: 3,
      title: "무손실 PDF 저장",
      desc: "본문 화질 손실 0%로 속성 정보만 깨끗하게 반영된 새 PDF를 다운로드합니다.",
    },
  ];

  const faqItems = [
    {
      question: "공공기관 블라인드 평가 제안서나 익명 논문 제출 시 왜 메타데이터를 지워야 하나요?",
      answer:
        "한글·워드·파워포인트에서 PDF로 변환하면 작성자(Author) 항목에 본인 이름이나 회사 PC 계정명이 자동으로 남습니다. [개인정보 메타데이터 완전 삭제]를 실행하면 작성자·제작기·XMP 이력을 1초 만에 0으로 초기화합니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <ToolHeader toolKey="metadata" tag="블라인드 제출용 작성자·흔적 완전 삭제 & 속성 편집" />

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
                setResultBlob(null);
              }}
              nextStepTitle="숨겨진 PDF 메타데이터 조회가 완료되었습니다!"
              nextStepHint="속성을 직접 수정하거나, 블라인드 제출용 원클릭 삭제 버튼을 눌러주세요."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200">
              {[
                { label: "문서 제목 (Title)", val: title, set: setTitle, ph: "예: 2026년 사업 제안서" },
                { label: "작성자 (Author — 개인정보 주의)", val: author, set: setAuthor, ph: "비워두면 작성자 정보 없음" },
                { label: "주제 / 설명 (Subject)", val: subject, set: setSubject, ph: "문서 요약 설명" },
                { label: "키워드 (Keywords, 쉼표 구분)", val: keywords, set: setKeywords, ph: "예: 제안서, 보고서, PDF" },
                { label: "원본 작성 프로그램 (Creator)", val: creator, set: setCreator, ph: "예: Microsoft Word" },
                { label: "PDF 변환 엔진 (Producer)", val: producer, set: setProducer, ph: "예: pdfpick.kr" },
              ].map((field) => (
                <div key={field.label} className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 block">{field.label}</label>
                  <input
                    type="text"
                    value={field.val}
                    onChange={(e) => field.set(e.target.value)}
                    placeholder={field.ph}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="w-full sm:w-auto px-7 py-4 bg-slate-900 hover:bg-slate-800 text-white font-black text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                <ShieldOff className="w-4 h-4 text-rose-400" />
                <span>개인정보 메타데이터 원클릭 완전 삭제 (블라인드용)</span>
              </button>

              <button
                type="button"
                onClick={() => handleSave(false)}
                className="w-full sm:w-auto px-8 py-4 bg-rose-600 hover:bg-rose-700 text-white font-black text-sm rounded-2xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Save className="w-4 h-4" />
                <span>수정된 메타데이터 저장 & 다운로드</span>
              </button>
            </div>

            {resultBlob && (
              <div className="space-y-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title={
                    lastAction === "strip"
                      ? "PDF 개인정보 메타데이터가 완전히 삭제되었습니다!"
                      : "PDF 메타데이터 수정이 완료되었습니다!"
                  }
                  description="본문 화질 손실 0%로 깔끔하게 처리된 PDF가 준비되었습니다."
                  actionHint="아래 [PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
                />
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-emerald-900">다운로드 준비 완료</h4>
                      <p className="text-xs text-emerald-700">
                        파일명: {lastAction === "strip" ? "clean_meta_" : "meta_"}
                        {file.name}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      downloadBlob(resultBlob, `${lastAction === "strip" ? "clean_meta_" : "meta_"}${file.name}`)
                    }
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>PDF 다시 다운로드</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 메타데이터 편집·삭제" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 메타데이터 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="PDF 속성 및 XMP 메타데이터를 처리하고 있습니다..."
      />
    </div>
  );
}
