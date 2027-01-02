"use client";

import Link from "next/link";
import { Monitor, Building2, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { trackEvent } from "@/lib/gtag";

interface MonetizationBannerProps {
  context?: string;
}

export default function MonetizationBanner({ context = "tool" }: MonetizationBannerProps) {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-8">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950 text-white p-6 sm:p-8 border border-slate-800 shadow-xl overflow-hidden relative">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Windows Offline Desktop Offer */}
          <div className="lg:col-span-7 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-300 text-[11px] font-extrabold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>사내 보안·망분리 PC & 어도비 아크로뱃 대체</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black tracking-tight leading-snug">
              인터넷 없이 실행되는{" "}
              <span className="text-rose-400">Windows 오프라인 영구판</span>이 필요하신가요?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              매달 3만 원대 Adobe 구독 대신 <strong>₩39,000 1회 결제 평생 소장</strong>! 회사 방화벽·망분리 PC에서도
              PDF 합치기·압축·투명 도장·HWP 변환을 100% 오프라인으로 처리하세요.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-emerald-300 font-semibold">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 외부 네트워크 0% 차단
              </span>
              <span>•</span>
              <span>법인카드·전자세금계산서 발급</span>
              <span>•</span>
              <span>5PC 팀 라이선스 지원</span>
            </div>
          </div>

          {/* Right: Dual High-Intent CTAs */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              href="/desktop"
              onClick={() => trackEvent("banner_desktop_click", "monetization", context)}
              className="w-full px-5 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white font-black text-xs sm:text-sm shadow-lg shadow-rose-900/40 transition-all flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <Monitor className="w-4 h-4 shrink-0" />
                <span>Windows 오프라인 영구판 (₩39,000)</span>
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>

            <Link
              href="/enterprise"
              onClick={() => trackEvent("banner_enterprise_click", "monetization", context)}
              className="w-full px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 font-bold text-xs sm:text-sm transition-all flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-sky-300 shrink-0" />
                <span>사내 구축형 · HWP API · B2B 견적 문의</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
