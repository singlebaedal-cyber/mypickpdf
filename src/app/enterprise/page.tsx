"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  ShieldCheck,
  Server,
  Code2,
  CheckCircle2,
  ArrowRight,
  FileSpreadsheet,
  Lock,
  Send,
  Mail,
  Monitor,
  Sparkles,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";

type InquiryType = "enterprise_onprem" | "desktop_team" | "hwp_api" | "custom_automation";

export default function EnterprisePage() {
  const [inquiryType, setInquiryType] = useState<InquiryType>("enterprise_onprem");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [seatsOrVolume, setSeatsOrVolume] = useState("");
  const [needsTaxInvoice, setNeedsTaxInvoice] = useState(true);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/b2b-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType,
          companyName,
          contactName,
          email,
          phone,
          seatsOrVolume,
          needsTaxInvoice,
          message,
          sourcePath: "/enterprise",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "문의 접수에 실패했습니다.");
      } else {
        setSubmittedId(data.inquiryId);
        trackEvent("b2b_inquiry_submit", "monetization", inquiryType);
      }
    } catch {
      setErrorMsg("네트워크 오류가 발생했습니다. fbihan@naver.com으로 직접 문의해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  const plans = [
    {
      id: "desktop_team" as InquiryType,
      badge: "중소기업 · 세무/법무 사무실 추천",
      title: "팀/기업 Windows 오프라인 라이선스",
      price: "연 ₩490,000 ~",
      subPrice: "10석 기준 (추가 좌석·영구 사이트 라이선스 협의)",
      icon: Monitor,
      accent: "border-rose-200 bg-rose-50/40",
      features: [
        "인터넷 100% 차단 폐쇄망 Windows PC 오프라인 설치",
        "PDF 합치기·압축·편집·투명 직인·주민번호 마스킹·HWP 변환 내장",
        "Adobe Acrobat Pro 대비 연간 소프트웨어 비용 최대 90% 절감",
        "전자세금계산서·공식 견적서·거래명세서 즉시 발급",
      ],
    },
    {
      id: "enterprise_onprem" as InquiryType,
      badge: "공공기관 · 금융 · 중견기업",
      title: "사내 구축형 (On-Premise / Docker) 포털",
      price: "연 ₩2,400,000 ~",
      subPrice: "사내 인트라넷 전용 설치 · 전 직원 무제한 사용",
      icon: Server,
      accent: "border-indigo-200 bg-indigo-50/40",
      features: [
        "사내 서버(Docker/Linux/Windows) 내부에 pdfpick 전체 포털 단독 구축",
        "외부 인터넷 통신 0% — ISMS-P · 내부 보안 감사 완벽 대응",
        "회사 로고·도메인 커스텀 브랜딩 및 사내 SSO/IP 접근 제어 지원",
        "신규 기능 업데이트 패키지 및 전담 기술 지원 제공",
      ],
    },
    {
      id: "hwp_api" as InquiryType,
      badge: "AI 스타트업 · RAG · SI 개발팀",
      title: "HWP/HWPX ↔ PDF·Text 변환 API & 자동화",
      price: "월 ₩99,000 ~",
      subPrice: "호출량 종량제 또는 사내 API 컨테이너 구축 협의",
      icon: Code2,
      accent: "border-emerald-200 bg-emerald-50/40",
      features: [
        "리눅스/클라우드 서버에서 한컴오피스 없이 HWP·HWPX → PDF/Markdown/JSON 추출",
        "LLM·사내 AI 챗봇(RAG) 파이프라인용 표 구조 보존 텍스트 파싱",
        "대량 이력서·계약서 개인정보(주민번호·연락처) 자동 탐지 및 일괄 마스킹 구축",
        "세무/경리 영수증·거래명세서 PDF → Excel 자동화 맞춤형 외주 개발",
      ],
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Hero */}
      <section className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 text-amber-300 text-xs font-extrabold mb-5 shadow-xs">
          <Building2 className="w-4 h-4" />
          <span>기업 · 공공기관 · 개발팀 전용 B2B 솔루션</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-5 [word-break:keep-all]">
          외부 유출 <span className="text-rose-600">0%</span> 사내 보안 PDF·HWP 구축 &amp;{" "}
          <span className="text-indigo-600">변환 API</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-7 [word-break:keep-all]">
          해외 PDF 사이트가 사내 보안망에서 차단되셨나요? 또는 AI·ERP 프로젝트에서 한글(HWP/HWPX) 변환 때문에
          고민 중이신가요? <strong>pdfpick의 100% 로컬 처리 엔진</strong>을 귀사의 보안 환경과 업무 시스템에
          맞춰 직접 구축해 드립니다.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-700">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            망분리·폐쇄망 100% 작동
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 shadow-2xs">
            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
            전자세금계산서·견적서 즉시 발행
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 shadow-2xs">
            <Lock className="w-4 h-4 text-rose-600" />
            비밀유지계약(NDA) 체결 가능
          </span>
        </div>
      </section>

      {/* 3 B2B Solutions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
        {plans.map((plan) => {
          const isSelected = inquiryType === plan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 sm:p-7 bg-white border-2 transition-all flex flex-col justify-between ${
                isSelected
                  ? "border-rose-500 shadow-xl ring-4 ring-rose-100"
                  : "border-slate-200 hover:border-slate-300 shadow-sm"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-extrabold">
                    {plan.badge}
                  </span>
                  <div className={`w-10 h-10 rounded-2xl border ${plan.accent} flex items-center justify-center`}>
                    <plan.icon className="w-5 h-5 text-slate-800" />
                  </div>
                </div>

                <h2 className="text-lg font-black text-slate-900 mb-2 [word-break:keep-all]">{plan.title}</h2>
                <div className="mb-4 pb-4 border-b border-slate-100">
                  <div className="text-2xl font-black text-rose-600">{plan.price}</div>
                  <p className="text-xs text-slate-500 mt-0.5">{plan.subPrice}</p>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 mb-6">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="#b2b-form"
                onClick={() => setInquiryType(plan.id)}
                className={`w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-black text-center transition-all flex items-center justify-center gap-1.5 ${
                  isSelected
                    ? "bg-rose-600 hover:bg-rose-700 text-white shadow-md"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                }`}
              >
                <span>이 상품으로 견적 문의</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          );
        })}
      </section>

      {/* Personal Desktop Cross-Link */}
      <section className="mb-14 p-5 sm:p-6 rounded-3xl bg-amber-50/80 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base">
              1~5대 PC에 바로 설치하실 개인·소규모 팀이신가요?
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              구축 절차 없이 ₩39,000 영구 라이선스 키만 입력해 바로 쓸 수 있는 Windows 오프라인 설치판이 준비되어 있습니다.
            </p>
          </div>
        </div>
        <Link
          href="/desktop"
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shrink-0 flex items-center gap-1.5"
        >
          <span>Windows 영구판 보기</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* Interactive Quote & Lead Capture Form */}
      <section id="b2b-form" className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
              맞춤 견적서 &amp; 도입 상담 신청
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              간단한 요구사항을 남겨주시면 <strong>영업일 기준 24시간 이내</strong>에 공식 견적서와 기술 안내서를
              이메일로 보내드립니다. (직접 메일 문의:{" "}
              <a href="mailto:fbihan@naver.com" className="text-rose-600 font-bold hover:underline">
                fbihan@naver.com
              </a>
              )
            </p>
          </div>

          {submittedId ? (
            <div className="p-8 rounded-3xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900">도입 문의가 정상 접수되었습니다!</h3>
              <p className="text-sm text-slate-600">
                접수 번호: <strong className="font-mono text-emerald-700">{submittedId}</strong>
                <br />
                입력하신 이메일(<strong>{email}</strong>)로 담당자가 빠르게 회신드리겠습니다.
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={`mailto:fbihan@naver.com?subject=${encodeURIComponent(`[pdfpick B2B 문의 ${submittedId}] ${companyName || contactName}`)}&body=${encodeURIComponent(`문의유형: ${inquiryType}\n회사/기관: ${companyName}\n담당자: ${contactName}\n연락처: ${phone}\n규모: ${seatsOrVolume}\n내용: ${message}`)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-bold hover:bg-emerald-100/60"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>급한 경우 이메일로 사본 바로 보내기</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedId(null);
                    setMessage("");
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                >
                  추가 문의 작성
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-2">문의 유형 선택</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: "desktop_team", label: "팀/기업 Windows 오프라인 라이선스" },
                    { id: "enterprise_onprem", label: "사내 구축형 (On-Premise / Docker)" },
                    { id: "hwp_api", label: "HWP/HWPX ↔ PDF·Text 변환 API" },
                    { id: "custom_automation", label: "문서·마스킹·엑셀 자동화 맞춤 구축" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInquiryType(opt.id as InquiryType)}
                      className={`px-4 py-3 rounded-xl text-left text-xs font-bold border transition-all ${
                        inquiryType === opt.id
                          ? "border-rose-500 bg-rose-50 text-rose-700 shadow-2xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                    회사 / 기관명 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="예: (주)피디에프 / OO세무회계사무소"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                    담당자 성함 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="예: 홍길동 팀장"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                    회신 이메일 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.co.kr"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">연락처 (선택)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010-0000-0000"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">예상 PC 대수 / 월 처리량</label>
                  <input
                    type="text"
                    value={seatsOrVolume}
                    onChange={(e) => setSeatsOrVolume(e.target.value)}
                    placeholder="예: 20PC / 월 1만 건"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">필요한 기능 및 환경 메모</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="예: 사내 망분리 PC 15대에 PDF 합치기/도장/HWP 변환 도입 검토 중입니다. 견적서와 테스트 파일 요청드립니다."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={needsTaxInvoice}
                  onChange={(e) => setNeedsTaxInvoice(e.target.checked)}
                  className="w-4 h-4 rounded accent-rose-600"
                />
                <span>공식 견적서 및 전자세금계산서 발급 안내가 필요합니다.</span>
              </label>

              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 disabled:opacity-60 text-white font-black text-sm sm:text-base shadow-lg shadow-rose-200 transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? "접수 중입니다..." : "무료 견적서 및 도입 상담 신청하기"}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
