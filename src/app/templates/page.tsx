"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FileText, Search, ArrowRight, ShieldCheck, Stamp } from "lucide-react";
import { DOCUMENT_TEMPLATES, TEMPLATE_CATEGORIES, TemplateCategory } from "@/lib/templates-data";
import AdBanner from "@/components/AdBanner";
import MonetizationBanner from "@/components/MonetizationBanner";

export default function TemplatesHubPage() {
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | "전체">("전체");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOCUMENT_TEMPLATES.filter((t) => {
      const catMatch = selectedCategory === "전체" || t.category === selectedCategory;
      const qMatch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
  }, [selectedCategory, query]);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <section className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-black mb-4">
          <Stamp className="w-4 h-4" />
          <span>무료 서식 20종 · 투명 도장 날인 · A4 PDF 즉시 저장</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3 [word-break:keep-all]">
          한국 실무 표준 서식 <span className="text-rose-600">무료 작성기</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
          한글·워드 프로그램 없이 브라우저에서 항목만 채우면 깔끔한 A4 PDF가 완성됩니다.
          모든 입력 내용은 외부 서버로 전송되지 않아(0% 저장) 개인정보와 계약 내용을 완벽하게 보호합니다.
        </p>

        {/* Search Input */}
        <div className="relative max-w-xl mx-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="필요한 서식 검색 (예: 근로계약서, 차용증, 위임장, 견적서, 월세)..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </section>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {(["전체", ...TEMPLATE_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all ${
              selectedCategory === cat
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:border-rose-300 hover:text-rose-600"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {filtered.map((tpl) => (
          <Link
            key={tpl.slug}
            href={`/templates/${tpl.slug}`}
            className="group bg-white rounded-3xl p-5 border border-slate-200 hover:border-rose-300 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-black">
                  {tpl.category}
                </span>
                <FileText className="w-4 h-4 text-slate-300 group-hover:text-rose-500 transition-colors" />
              </div>
              <h2 className="text-base font-black text-slate-900 group-hover:text-rose-600 transition-colors mb-1.5">
                {tpl.name}
              </h2>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{tpl.seoDescription}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700 group-hover:text-rose-600">
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> 로컬 PDF 생성
              </span>
              <span className="inline-flex items-center gap-1">
                <span>작성하기</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <AdBanner format="horizontal" />
      <MonetizationBanner context="templates_hub" />
    </div>
  );
}
