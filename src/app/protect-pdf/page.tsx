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
import { protectPdfWithPassword } from "@/lib/pdf-security";
import { downloadBlob, getPDFPageCount } from "@/lib/pdf-utils";
import { Lock, Download, CheckCircle, Eye, EyeOff, ShieldCheck, KeyRound } from "lucide-react";

export default function ProtectPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [allowPrinting, setAllowPrinting] = useState<boolean>(true);
  const [allowCopying, setAllowCopying] = useState<boolean>(false);
  const [allowModifying, setAllowModifying] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [protectedBlob, setProtectedBlob] = useState<Uint8Array | null>(null);

  const handleFileSelected = async (files: File[]) => {
    const pdfFile = files.find((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (!pdfFile) return;

    setFile(pdfFile);
    setProtectedBlob(null);
    try {
      const count = await getPDFPageCount(pdfFile);
      setPageCount(count);
    } catch {
      setPageCount(0);
    }
  };

  const passwordStrength =
    password.length === 0
      ? null
      : password.length < 6
        ? { label: "약함 (6자 이상 권장)", color: "text-amber-600 bg-amber-50 border-amber-200" }
        : password.length >= 10 && /[0-9]/.test(password) && /[a-zA-Z]/.test(password)
          ? { label: "매우 강력 (AES-256)", color: "text-emerald-700 bg-emerald-50 border-emerald-200" }
          : { label: "보통 (안전)", color: "text-blue-700 bg-blue-50 border-blue-200" };

  const handleProtect = async () => {
    if (!file) return;
    if (!password.trim()) {
      alert("설정할 비밀번호를 입력해 주세요.");
      return;
    }
    if (password !== confirmPassword) {
      alert("비밀번호 확인이 일치하지 않습니다. 다시 확인해 주세요.");
      return;
    }

    try {
      setIsProcessing(true);
      setProgress(15);

      const bytes = await protectPdfWithPassword(
        file,
        {
          userPassword: password,
          allowPrinting,
          allowCopying,
          allowModifying,
        },
        (p) => setProgress(p)
      );

      setProtectedBlob(bytes);
      setIsProcessing(false);
      downloadBlob(bytes, `protected_${file.name}`);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "PDF 암호화 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const howToSteps = [
    {
      step: 1,
      title: "보안할 PDF 선택",
      desc: "계약서, 급여명세서, 신분증 사본 등 비밀번호를 걸고 싶은 PDF를 업로드합니다.",
    },
    {
      step: 2,
      title: "비밀번호 및 권한 설정",
      desc: "열기 비밀번호를 입력하고 인쇄·복사·편집 허용 여부를 선택합니다.",
    },
    {
      step: 3,
      title: "AES-256 암호화 저장",
      desc: "브라우저 로컬에서 즉시 암호화되어 안전한 잠금 PDF가 다운로드됩니다.",
    },
  ];

  const faqItems = [
    {
      question: "설정한 비밀번호나 PDF 파일이 서버에 전송되나요?",
      answer:
        "전혀 전송되지 않습니다! pdfpick은 100% 브라우저 메모리 내에서 AES-256 암호화를 수행하므로 비밀번호와 문서 원본 모두 단 1바이트도 외부 서버로 나가지 않습니다.",
    },
    {
      question: "어떤 뷰어에서 비밀번호 잠금이 적용되나요?",
      answer:
        "Adobe Acrobat Reader, 크롬·엣지·사파리 브라우저, macOS 미리보기, 스마트폰(iOS/안드로이드) PDF 뷰어 등 모든 국제 표준 PDF 리더에서 암호 입력 창이 정상 표시됩니다.",
    },
    {
      question: "비밀번호를 잊어버리면 복구할 수 있나요?",
      answer:
        "서버에 암호를 저장하지 않는 진정한 AES-256 로컬 암호화 방식이므로 분실 시 복구가 불가능합니다. 설정하신 비밀번호를 반드시 별도로 메모해 두세요.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <ToolHeader toolKey="protect" tag="AES-256 군사급 로컬 암호화" />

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
                setProtectedBlob(null);
                setPassword("");
                setConfirmPassword("");
              }}
              nextStepTitle="암호화할 PDF 문서가 준비되었습니다!"
              nextStepHint="비밀번호와 권한 옵션을 설정한 뒤 [PDF 비밀번호 잠금 시작]을 눌러주세요."
            />

            <MascotActionNotice
              mood="ready"
              title="비밀번호도 서버로 전송되지 않아 100% 안전해요! 🔒"
              description="입력하신 비밀번호로 내 기기 메모리 안에서 직접 AES-256 암호화를 적용합니다."
              actionHint="비밀번호 2회 입력 후 잠금 버튼 클릭"
            />

            {/* Password Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-slate-700 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-rose-600" />
                    문서 열기 비밀번호
                  </span>
                  {passwordStrength && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${passwordStrength.color}`}>
                      {passwordStrength.label}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="비밀번호 입력 (영문·숫자 권장)"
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

              <div className="space-y-2">
                <label className="text-xs font-extrabold text-slate-700 block">비밀번호 다시 입력 (확인)</label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="동일한 비밀번호를 한 번 더 입력"
                  className={`w-full px-4 py-3 rounded-xl bg-white border text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 ${
                    confirmPassword && confirmPassword !== password
                      ? "border-rose-400 focus:ring-rose-400"
                      : "border-slate-300 focus:ring-rose-500"
                  }`}
                />
                {confirmPassword && confirmPassword !== password && (
                  <p className="text-[11px] font-bold text-rose-600">비밀번호가 일치하지 않습니다.</p>
                )}
              </div>
            </div>

            {/* Security Permissions */}
            <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-3">
              <div className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>문서 보안 권한 세부 설정</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowPrinting}
                    onChange={(e) => setAllowPrinting(e.target.checked)}
                    className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                  />
                  <span className="font-bold text-slate-700">인쇄 허용</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowCopying}
                    onChange={(e) => setAllowCopying(e.target.checked)}
                    className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                  />
                  <span className="font-bold text-slate-700">텍스트 복사 허용</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowModifying}
                    onChange={(e) => setAllowModifying(e.target.checked)}
                    className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                  />
                  <span className="font-bold text-slate-700">문서 편집 허용</span>
                </label>
              </div>
            </div>

            {/* Action */}
            <div className="flex justify-end">
              <button
                onClick={handleProtect}
                disabled={!password || password !== confirmPassword}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-base rounded-2xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-all hover:scale-105"
              >
                <Lock className="w-5 h-5" />
                <span>PDF 비밀번호 잠금 시작</span>
              </button>
            </div>

            {protectedBlob && (
              <div className="space-y-4 animate-in fade-in">
                <MascotActionNotice
                  mood="hooray"
                  title="PDF AES-256 비밀번호 암호화가 완료되었습니다!"
                  description="안전하게 잠긴 PDF 문서가 생성되었습니다. 설정하신 비밀번호로만 열람할 수 있습니다."
                  actionHint="아래 [잠긴 PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
                />
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-emerald-900">암호화된 PDF 다운로드 준비 완료</h4>
                      <p className="text-xs text-emerald-700">파일명: protected_{file.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => downloadBlob(protectedBlob, `protected_${file.name}`)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 shrink-0 hover:scale-105 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>잠긴 PDF 다시 다운로드</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="PDF 비밀번호 잠금" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection title="PDF 비밀번호 잠금 자주 묻는 질문" items={faqItems} />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="브라우저 로컬에서 AES-256 암호화를 적용하고 있습니다..."
      />
    </div>
  );
}
