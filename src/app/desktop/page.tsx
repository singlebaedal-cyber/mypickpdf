"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Monitor,
  WifiOff,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Building2,
  KeyRound,
  FileCheck2,
  Send,
  ShoppingBag,
  HelpCircle,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";

const SMARTSTORE_URL = process.env.NEXT_PUBLIC_SMARTSTORE_URL || "";

export default function DesktopPage() {
  const [selectedPlan, setSelectedPlan] = useState<"desktop_personal" | "desktop_team">("desktop_personal");
  const [contactName, setContactName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [needsTaxInvoice, setNeedsTaxInvoice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderTicket, setOrderTicket] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/b2b-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: selectedPlan,
          companyName: companyName || "개인 구매",
          contactName,
          email,
          phone,
          seatsOrVolume: selectedPlan === "desktop_personal" ? "1 PC 영구 라이선스 (₩39,000)" : "5 PC 팀 영구 패키지 (₩149,000)",
          needsTaxInvoice,
          message: `PDFPick Desktop Windows 오프라인 영구판 구매/결제 링크 요청 (${selectedPlan})`,
          sourcePath: "/desktop",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "신청 처리 중 오류가 발생했습니다.");
      } else {
        setOrderTicket(data.inquiryId);
        trackEvent("desktop_purchase_intent", "monetization", selectedPlan, selectedPlan === "desktop_personal" ? 39000 : 149000);
      }
    } catch {
      setErrorMsg("네트워크 오류가 발생했습니다. fbihan@naver.com으로 메일 주시면 즉시 안내해 드립니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const includedFeatures = [
    "PDF 합치기 · 나누기 · 페이지 순서 변경/삭제",
    "화질 보존 PDF 용량 줄이기 (정부24·나라장터 10MB 최적화)",
    "계약서 투명 배경 도장(직인) 자동 추출 및 자필 전자서명",
    "주민등록번호·계좌번호 마스킹(화이트아웃) & 영구 평탄화",
    "한글(HWP/HWPX) ↔ PDF·Word·Excel 양방향 로컬 변환",
    "AES-256 비밀번호 잠금 및 은행·홈택스 PDF 암호 해제",
    "스캔 PDF OCR 글자 추출, 메타데이터 블라인드 삭제, PDF/A 변환",
    "이미지 일괄 압축(WebP/JPG) & 동영상 용량 압축 내장",
  ];

  const faqs = [
    {
      q: "정말 인터넷 선을 뽑은 PC에서도 실행되나요?",
      a: "네! PDFPick Desktop은 앱 내부에 로컬 엔진이 완전히 패키징되어 있으며, 외부 네트워크 요청을 차단한 상태로 동작합니다. 최초 라이선스 키 인증 역시 인터넷 연결 없이 오프라인 서명 검증 방식으로 즉시 활성화됩니다.",
    },
    {
      q: "매달 결제되는 구독 상품인가요?",
      a: "아니요! 1회 결제 평생 소장(영구 라이선스)입니다. Adobe Acrobat Pro처럼 매달 3만 원 이상 빠져나가지 않으며, 구매하신 v1.x 버전의 모든 버그 수정 및 기능 개선 업데이트가 무료로 제공됩니다.",
    },
    {
      q: "회사 법인카드 결제나 전자세금계산서·견적서 발급이 되나요?",
      a: "네! 네이버 스마트스토어 결제 시 법인카드·지출증빙 현금영수증이 자동 처리되며, 세금계산서나 품의용 공식 견적서가 필요하신 경우 아래 신청폼에서 '세금계산서 필요'에 체크해 주시면 영업일 24시간 내로 발급해 드립니다.",
    },
    {
      q: "Windows 몇 버전에서 지원하나요?",
      a: "Windows 10 및 Windows 11 (64-bit) 환경에서 설치형(.exe) 및 무설치 포터블(.exe) 버전 모두 지원합니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Hero */}
      <section className="text-center max-w-4xl mx-auto mb-14">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black mb-5">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Windows 10 / 11 · 인터넷 0% 완전 오프라인 보안 설치판</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-5 [word-break:keep-all]">
          어도비 아크로뱃 <span className="text-rose-600">1/10 가격</span>,
          <br className="hidden sm:block" /> 인터넷 없이 평생 쓰는{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-orange-500">
            PDFPick Desktop
          </span>
        </h1>

        <p className="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto mb-8 [word-break:keep-all]">
          회사 보안팀에서 해외 PDF 사이트를 막아두셨나요? 매달 3만 원대 구독료 없이{" "}
          <strong>₩39,000 1회 결제</strong>로 망분리·보안 PC에서도 PDF 합치기, 압축, 투명 도장,
          주민번호 가리기, HWP 변환까지 30가지 도구를 평생 안전하게 사용하세요.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {SMARTSTORE_URL ? (
            <a
              href={SMARTSTORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("smartstore_outbound_click", "monetization", "hero")}
              className="px-7 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-sm sm:text-base shadow-lg shadow-emerald-200 transition-all flex items-center gap-2"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>네이버 스마트스토어에서 바로 구매 (₩39,000)</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          ) : (
            <a
              href="#desktop-order"
              className="px-7 py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 text-white font-black text-sm sm:text-base shadow-lg shadow-rose-200 transition-all flex items-center gap-2"
            >
              <Monitor className="w-5 h-5" />
              <span>출시 특가 ₩39,000 영구판 신청하기</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          )}
          <Link
            href="/enterprise"
            className="px-6 py-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-extrabold text-sm transition-all flex items-center gap-2"
          >
            <Building2 className="w-4 h-4 text-indigo-600" />
            <span>10PC 이상 기업·사내구축 견적</span>
          </Link>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="mb-16 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm">
        <div className="text-center mb-8">
          <span className="text-xs font-black uppercase tracking-wider text-rose-600">Why PDFPick Desktop?</span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            왜 직장인과 중소기업이 PDFPick Desktop으로 갈아탈까요?
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3.5 text-left font-black text-slate-700">비교 항목</th>
                <th className="px-4 py-3.5 text-left font-black text-slate-500">Adobe Acrobat Pro</th>
                <th className="px-4 py-3.5 text-left font-black text-slate-500">해외 무료 웹 PDF 사이트</th>
                <th className="px-4 py-3.5 text-left font-black text-rose-600 bg-rose-50/70">
                  PDFPick Desktop (영구판)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <tr>
                <td className="px-4 py-3.5 font-bold text-slate-800">3년 총 비용 (1인 기준)</td>
                <td className="px-4 py-3.5 text-slate-600">약 ₩1,080,000+ (매월 구독)</td>
                <td className="px-4 py-3.5 text-slate-600">약 ₩300,000+ (Pro 구독 시)</td>
                <td className="px-4 py-3.5 font-black text-rose-600 bg-rose-50/40">₩39,000 (1회 결제 끝)</td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-bold text-slate-800">외부 서버 파일 업로드</td>
                <td className="px-4 py-3.5 text-slate-600">클라우드 동기화 시 전송</td>
                <td className="px-4 py-3.5 text-rose-600 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <XCircle className="w-4 h-4" /> 해외 서버 100% 업로드
                  </span>
                </td>
                <td className="px-4 py-3.5 text-emerald-700 font-black bg-rose-50/40">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> 0% (외부 통신 전면 차단)
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-bold text-slate-800">망분리 / 오프라인 PC 작동</td>
                <td className="px-4 py-3.5 text-slate-600">정기 온라인 인증 필요</td>
                <td className="px-4 py-3.5 text-rose-600 font-semibold">사용 불가 (사내 차단)</td>
                <td className="px-4 py-3.5 text-emerald-700 font-black bg-rose-50/40">100% 오프라인 실행 &amp; 인증</td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-bold text-slate-800">한국 행정 특화 기능</td>
                <td className="px-4 py-3.5 text-slate-600">HWP 변환·투명 도장 미지원</td>
                <td className="px-4 py-3.5 text-slate-600">HWP/HWPX 미지원</td>
                <td className="px-4 py-3.5 text-slate-900 font-bold bg-rose-50/40">
                  HWP/HWPX · 투명 직인 · 주민번호 마스킹 기본 탑재
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Included 30+ Tools Summary */}
      <section className="mb-16 bg-slate-900 text-white rounded-3xl p-6 sm:p-10">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-extrabold mb-2">
          <Sparkles className="w-4 h-4" />
          <span>추가 과금 없이 30+ 전체 기능 포함</span>
        </div>
        <h2 className="text-2xl font-black mb-6">설치 파일 하나에 들어 있는 핵심 실무 기능</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {includedFeatures.map((feat, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/70 text-xs sm:text-sm text-slate-200"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {/* Personal */}
        <div
          className={`rounded-3xl p-7 bg-white border-2 transition-all flex flex-col justify-between ${
            selectedPlan === "desktop_personal"
              ? "border-rose-500 shadow-xl ring-4 ring-rose-100"
              : "border-slate-200 shadow-sm"
          }`}
        >
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-[11px] font-black mb-3">
              출시 기념 50% 특가
            </span>
            <h3 className="text-xl font-black text-slate-900 mb-1">개인 영구 라이선스</h3>
            <p className="text-xs text-slate-500 mb-4">직장인 · 프리랜서 · 1인 대표 (Windows 1 PC)</p>
            <div className="flex items-baseline gap-2 mb-5 pb-5 border-b border-slate-100">
              <span className="text-3xl font-black text-slate-900">₩39,000</span>
              <span className="text-xs line-through text-slate-400">₩79,000</span>
              <span className="text-xs font-bold text-rose-600">/ 평생</span>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 mb-6">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Windows 1 PC 영구 설치 &amp; 포터블</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> 30+ 전체 PDF·HWP·이미지 도구 무제한</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> 오프라인 라이선스 키 즉시 발급</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> v1.x 마이너 업데이트 무료</li>
            </ul>
          </div>
          <a
            href="#desktop-order"
            onClick={() => setSelectedPlan("desktop_personal")}
            className="w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm text-center transition-colors"
          >
            ₩39,000 개인판 선택
          </a>
        </div>

        {/* Team 5 PC */}
        <div
          className={`rounded-3xl p-7 bg-white border-2 transition-all flex flex-col justify-between ${
            selectedPlan === "desktop_team"
              ? "border-indigo-500 shadow-xl ring-4 ring-indigo-100"
              : "border-slate-200 shadow-sm"
          }`}
        >
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-black mb-3">
              세무·법무·중소기업 BEST
            </span>
            <h3 className="text-xl font-black text-slate-900 mb-1">소규모 팀 패키지 (5 PC)</h3>
            <p className="text-xs text-slate-500 mb-4">PC당 ₩29,800 · 법인카드/세금계산서 발급</p>
            <div className="flex items-baseline gap-2 mb-5 pb-5 border-b border-slate-100">
              <span className="text-3xl font-black text-indigo-600">₩149,000</span>
              <span className="text-xs font-bold text-slate-500">/ 5 PC 평생</span>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 mb-6">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Windows 5대 PC 동시 영구 사용</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> 사내 망분리 배포용 단일 설치파일 제공</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> 전자세금계산서·견적서·거래명세서 발급</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> 우선 이메일 기술 지원 포함</li>
            </ul>
          </div>
          <a
            href="#desktop-order"
            onClick={() => setSelectedPlan("desktop_team")}
            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm text-center transition-colors"
          >
            ₩149,000 5PC 팀판 선택
          </a>
        </div>

        {/* Enterprise */}
        <div className="rounded-3xl p-7 bg-slate-900 text-white border border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-amber-300 text-[11px] font-black mb-3">
              10PC+ · 공공기관 · API
            </span>
            <h3 className="text-xl font-black mb-1">기업 사이트 라이선스 / 사내구축</h3>
            <p className="text-xs text-slate-400 mb-4">전 직원 무제한 · Docker 인트라넷 포털</p>
            <div className="flex items-baseline gap-2 mb-5 pb-5 border-b border-slate-800">
              <span className="text-3xl font-black text-amber-300">별도 견적</span>
              <span className="text-xs text-slate-400">(연 ₩49만~)</span>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 mb-6">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 10석~무제한 사이트 라이선스</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 사내망 Docker 포털 단독 구축</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> HWP/HWPX ↔ PDF 변환 REST API</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 보안성 검토 자료 &amp; NDA 체결</li>
            </ul>
          </div>
          <Link
            href="/enterprise"
            className="w-full py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-sm text-center transition-colors flex items-center justify-center gap-1.5"
          >
            <span>기업 견적 문의하기</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Direct Order / License Request Form */}
      <section id="desktop-order" className="mb-16 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-2 text-rose-600 text-xs font-black mb-2">
            <KeyRound className="w-4 h-4" />
            <span>간편 구매 · 라이선스 키 발급 신청</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">
            Windows 오프라인 영구판 신청하기
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mb-6">
            신청을 남겨주시면 <strong>결제 링크(카드/계좌이체/세금계산서)</strong>와 함께{" "}
            <strong>Windows 설치 파일(.exe) 및 전용 오프라인 라이선스 키</strong>를 이메일로 바로 보내드립니다.
          </p>

          {orderTicket ? (
            <div className="p-7 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2.5">
              <FileCheck2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-black text-slate-900">신청이 완료되었습니다!</h3>
              <p className="text-xs sm:text-sm text-slate-700">
                접수 번호: <strong className="font-mono text-emerald-700">{orderTicket}</strong>
                <br />
                입력하신 <strong>{email}</strong>로 결제 안내 및 설치 파일 다운로드 링크를 보내드리겠습니다.
              </p>
            </div>
          ) : (
            <form onSubmit={handleOrderSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPlan("desktop_personal")}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    selectedPlan === "desktop_personal"
                      ? "border-rose-500 bg-rose-50 text-rose-800"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className="text-xs font-black">개인 영구판 (1 PC)</div>
                  <div className="text-sm font-black mt-0.5">₩39,000</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlan("desktop_team")}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    selectedPlan === "desktop_team"
                      ? "border-indigo-500 bg-indigo-50 text-indigo-800"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className="text-xs font-black">팀 영구 패키지 (5 PC)</div>
                  <div className="text-sm font-black mt-0.5">₩149,000</div>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    성함 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="홍길동"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    라이선스 수령 이메일 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">회사/기관명 (선택)</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="개인 구매 시 비워두셔도 됩니다"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">연락처 (선택)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010-0000-0000"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={needsTaxInvoice}
                  onChange={(e) => setNeedsTaxInvoice(e.target.checked)}
                  className="w-4 h-4 rounded accent-rose-600"
                />
                <span>품의용 공식 견적서 / 전자세금계산서 발급이 필요합니다.</span>
              </label>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 disabled:opacity-60 text-white font-black text-sm sm:text-base shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? "신청 중..."
                    : selectedPlan === "desktop_personal"
                    ? "개인 영구판 (₩39,000) 구매·발급 신청"
                    : "5PC 팀 패키지 (₩149,000) 구매·견적 신청"}
                </span>
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-6 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-rose-600" />
          <span>자주 묻는 질문</span>
        </h2>
        <div className="space-y-3">
          {faqs.map((item, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-white border border-slate-200">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1.5">Q. {item.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
