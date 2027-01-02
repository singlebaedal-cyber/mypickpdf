"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, TrendingUp, Calendar, Clock, ArrowRight } from "lucide-react";
import type { NewsArticle } from "@/lib/news-articles";
import { NEWS_CATEGORIES } from "@/lib/news-articles";
import AdBanner from "@/components/AdBanner";

interface NewsHubClientProps {
  articles: NewsArticle[];
}

export default function NewsHubClient({ articles }: NewsHubClientProps) {
  const [selectedCat, setSelectedCat] = useState<string>("전체");
  const [query, setQuery] = useState<string>("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const catOk = selectedCat === "전체" || a.category === selectedCat;
      const qOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [articles, selectedCat, query]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <section className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-extrabold mb-4">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>2027 대한민국 사회 관심사 · 생활경제 · 정책 인사이트</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3 [word-break:keep-all]">
          오늘 사람들이 가장 많이 찾는 <span className="text-blue-600">생활·정책·사회 이슈</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mb-6">
          지원금·연말정산·전세 안전·건강검진·생활법률·AI 트렌드까지 복잡한 정보를 비교표와 체크리스트로 한눈에 정리합니다.
        </p>

        <div className="relative max-w-xl mx-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="관심 키워드 검색 (예: K패스, 연말정산, 전세사기, 건강검진, ISA)..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        <button
          onClick={() => setSelectedCat("전체")}
          className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all ${
            selectedCat === "전체"
              ? "bg-slate-900 text-white"
              : "bg-white border border-slate-200 text-slate-600 hover:border-blue-300"
          }`}
        >
          전체 ({articles.length})
        </button>
        {NEWS_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCat(cat)}
            className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all ${
              selectedCat === cat
                ? "bg-blue-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:border-blue-300"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {featured && (
        <Link
          href={`/news/${featured.slug}`}
          className="block mb-8 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-lg transition-all group"
        >
          <div className="flex flex-wrap items-center gap-2.5 text-xs mb-3">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-black">
              {featured.category}
            </span>
            <span className="text-slate-400 inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {featured.updatedAt}
            </span>
            <span className="text-slate-400 inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {featured.readTime}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 group-hover:text-blue-600 transition-colors mb-3 [word-break:keep-all]">
            {featured.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
            {featured.summary}
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600">
            <span>핵심 정리 및 비교표 보기</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </Link>
      )}

      <AdBanner format="horizontal" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-8">
        {rest.map((art) => (
          <Link
            key={art.slug}
            href={`/news/${art.slug}`}
            className="group bg-white rounded-3xl p-6 border border-slate-200 hover:border-blue-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[11px] mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-extrabold">
                  {art.category}
                </span>
                <span className="text-slate-400">{art.updatedAt}</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors leading-snug mb-2 line-clamp-2">
                {art.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 line-clamp-3 leading-relaxed">
                {art.summary}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700 group-hover:text-blue-600">
              <span>읽는 시간 {art.readTime}</span>
              <span className="inline-flex items-center gap-1">
                <span>자세히 보기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <AdBanner format="responsive" />
    </div>
  );
}
