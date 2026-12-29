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
import { unlockPdfWithPassword } from "@/lib/pdf-security";
import { downloadBlob } from "@/lib/pdf-utils";
import { Unlock, Download, CheckCircle, Eye, EyeOff, KeyRound, AlertCircle } from "lucide-react";

export default function UnlockPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [unlockedResult, setUnlockedResult] = useState<{ bytes: Uint8Array; pageCount: number } | null>(null);

  const handleFileSelected = (files: File[]) => {
    const pdfFile = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdfFile) return;

    setFile(pdfFile);
    setUnlockedResult(null);
    setErrorMsg(null);
    setPassword("");
  };

  const handleUnlock = async () => {
    if (!file) return;

    try {
      setIsProcessing(true);
      setErrorMsg(null);
      setProgress(15);

      const res = await unlockPdfWithPassword(file, password, (p) => setProgress(p));
      setUnlockedResult(res);
      setIsProcessing(false);

      downloadBlob(res.bytes, `unlocked_${file.name}`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || "PDF 잠금 해제 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const howToSteps = [
    {
      step: 1,
      title: "잠긴 PDF 업로드",
      desc: "비밀번호나 인쇄·복사 제한이 걸린 PDF 문서(카드 명세서, 은행 서류 등)를 선택합니다.",
    },
    {
      step: 2,
      title: "비밀번호 입력",
      desc: "열기 암호가 있는 경우 비밀번호를 입력하세요. (인쇄·복사 제한만 걸린 PDF는 비워둔 채 바로 해제 가능)",
    },
    {
      step: 3,
      title: "암호 없는 PDF 저장",
      desc: "비밀번호와 제한 권한이 깔끔하게 제거된 새 PDF 문서가 즉시 다운로드됩니다.",
    },
  ];

  const faqItems = [
    {
      question: "은행·카드사 명세서 비밀번호를 매번 입력하기 귀찮은데 해제할 수 있나요?",
      answer:
        "네! 본인이 알고 있는 비밀번호(예: 생년월일 6자리 등)를 한 번만 입력해 해제하면, 이후에는 비밀번호 없이 자유롭게 열람·인쇄·병합할 수 있는 일반 PDF로 저장됩니다.",
    },
    {
      question: "비밀번호가 외부 서버로 전송되거나 저장되나요?",
      answer:
        "절대 아닙니다. 모든 복호화 연산은 사용자의 웹 브라우저 메모리 안에서만 실행되므로 금융·개인 문서도 100% 안전합니다.",
    },
    {
      question: "열기 암호는 없는데 인쇄·복사가 막힌 PDF도 풀 수 있나요?",
      answer:
        "네! 열기 비밀번호 없이 편집·인쇄 제한만 걸려 있는 경우 비밀번호 입력란을 비워둔 채 [PDF 잠금 해제 시작]을 누르면 즉시 제한이 해제됩니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <ToolHeader toolKey="unlock" tag="비밀번호·인쇄제한 1초 로컬 해제" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12">
        {!file ? (
          <FileDropzone onFilesSelected={handleFileSelected} accept=".pdf,application/pdf" multiple={false} />
        ) : (
          <div className="space-y-6">
            <UploadedFileCard
              file={file}
              onReset={() => {
                setFile(null);
                setUnlockedResult(null);
                setErrorMsg(null);
                setPassword("");
              }}
              nextStepTitle="잠금 해제할 PDF 문서가 준비되었습니다!"
              nextStepHint="문서 비밀번호를 입력하고 [PDF 잠금 해제 시작]을 눌러주세요."
            />

            <MascotActionNotice
              mood="ready"
              title="브라우저 안에서 안전하게 암호를 제거해 드려요! 🔓"
              description="열기 비밀번호가 있는 문서는 암호를 입력하시고, 인쇄·복사 제한만 걸린 문서는 비워둔 채 바로 해제 버튼을 눌러보세요."
              actionHint="비밀번호 입력(선택) 후 해제 버튼 클릭"
            />

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-rose-600" />
                <span>현재 PDF 비밀번호 (열기 암호가 없다면 비워두세요)</span>
              </label>
              <div className="relative max-w-md">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleUnlock();
                  }}
                  placeholder="예: 생년월일 6자리 또는 문서 비밀번호"
                  className="w-full px-4 py-3 pr-10 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="비밀번호 보기 토글"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={handleUnlock}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-base rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all hover:scale-105"
              >
                <Unlock className="w-5 h-5" />
                <span>PDF 잠금 해제 시작</span>
              </button>
            </div>

            {unlockedResult && (
              <div className="space-y-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="PDF 비밀번호 및 권한 제한 해제가 완료되었습니다!"
                  description={`총 ${unlockedResult.pageCount}페이지의 비밀번호가 영구 제거되었습니다. 이제 자유롭게 열람·인쇄·편집하실 수 있습니다.`}
                  actionHint="아래 [해제된 PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
                />
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-emerald-900">잠금 해제 PDF 다운로드 준비 완료</h4>
                      <p className="text-xs text-emerald-700">
                        파일명: unlocked_{file.name} ({unlockedResult.pageCount}페이지)
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => downloadBlob(unlockedResult.bytes, `unlocked_${file.name}`)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 shrink-0 hover:scale-105 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>해제된 PDF 다시 다운로드</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 비밀번호 해제" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 비밀번호 해제 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="브라우저 로컬에서 PDF 암호 및 보안 제한을 해제하고 있습니다..."
      />
    </div>
  );
}
