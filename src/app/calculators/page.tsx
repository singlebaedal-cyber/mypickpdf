"use client";

import React from "react";
import Link from "next/link";
import { Calculator, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { CALCULATORS } from "@/lib/calculators-data";
import AdBanner from "@/components/AdBanner";
import MonetizationBanner from "@/components/MonetizationBanner";

export default function CalculatorsHubPage() {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <section className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-black mb-4">
          <Sparkles className="w-4 h-4" />
          <span>2027 최신 기준 반영 · 100% 브라우저 계산 · 결과표 PDF 저장</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3 [word-break:keep-all]">
          한국 실무 <span className="text-indigo-600">금융·세무·부동산 계산기</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          연봉 실수령액, 퇴직금, 실업급여, 부동산 복비·취득세, 대출 이자, 증여세, 2027 정부지원사업 자격 진단까지
          회원가입 없이 즉시 계산하고 A4 PDF 요약표로 저장하세요.
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
        {CALCULATORS.map((calc) => (
          <Link
            key={calc.slug}
            href={`/calculators/${calc.slug}`}
            className="group bg-white rounded-3xl p-6 border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black">
                  {calc.category}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-extrabold">
                  {calc.badge}
                </span>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center mb-3 shadow-xs">
                <Calculator className="w-5 h-5" />
              </div>
              <h2 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors mb-1.5">
                {calc.name}
              </h2>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{calc.seoDescription}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700 group-hover:text-indigo-600">
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> PDF 저장 지원
              </span>
              <span className="inline-flex items-center gap-1">
                <span>계산하기</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <AdBanner format="horizontal" />
      <MonetizationBanner context="calculators_hub" />
    </div>
  );
}
