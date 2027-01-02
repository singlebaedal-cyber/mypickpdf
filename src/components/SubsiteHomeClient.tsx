"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Calendar, Clock, ArrowRight, TrendingUp } from "lucide-react";
import type { SubsiteArticle, SubsiteConfig } from "@/lib/subsites-registry";
import AdBanner from "@/components/AdBanner";

interface SubsiteHomeClientProps {
  site: SubsiteConfig;
  articles: SubsiteArticle[];
}

export default function SubsiteHomeClient({ site, articles }: SubsiteHomeClientProps) {
  const [query, setQuery] = useState("");
  const [linkPrefix, setLinkPrefix] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hostname.toLowerCase() !== site.subdomain) {
      setLinkPrefix(`/sites/${site.id}`);
    }
  }, [site.id, site.subdomain]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [articles, query]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Branded Hero */}
      <section className="text-center max-w-3xl mx-auto mb-10">
        <div className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-xs font-extrabold mb-4 ${site.accentBadge}`}>
          <TrendingUp className="w-3.5 h-3.5" />
          <span>{site.brandName} · {site.tagline}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3 [word-break:keep-all]">
          {site.brandName} — <span className={site.accentText}>핵심 비교표 &amp; 실전 가이드</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mb-6 leading-relaxed">
          {site.description}
        </p>

        <div className="relative max-w-lg mx-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`${site.brandName} 내 키워드 검색...`}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-slate-200 shadow-xs text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
        </div>
      </section>

      {/* Featured Story */}
      {featured && (
        <Link
          href={`${linkPrefix}/articles/${featured.slug}`}
          className={`block mb-8 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 ${site.accentBorder} shadow-sm hover:shadow-lg transition-all group`}
        >
          <div className="flex flex-wrap items-center gap-2.5 text-xs mb-3">
            <span className={`px-3 py-1 rounded-full border font-black ${site.accentBadge}`}>
              {featured.category}
            </span>
            <span className="text-slate-400 inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {featured.updatedAt}
            </span>
            <span className="text-slate-400 inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {featured.readTime}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-3 [word-break:keep-all]">
            {featured.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
            {featured.summary}
          </p>
          <span className={`inline-flex items-center gap-1.5 text-xs font-black ${site.accentText}`}>
            <span>핵심 정리 및 비교표 보기</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </Link>
      )}

      <AdBanner format="horizontal" />

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 my-8">
        {rest.map((art) => (
          <Link
            key={art.slug}
            href={`${linkPrefix}/articles/${art.slug}`}
            className={`group bg-white rounded-3xl p-6 border border-slate-200 ${site.accentBorder} shadow-xs hover:shadow-md transition-all flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-center justify-between text-[11px] mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-extrabold">
                  {art.category}
                </span>
                <span className="text-slate-400">{art.updatedAt}</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug mb-2">
                {art.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 line-clamp-3 leading-relaxed">
                {art.summary}
              </p>
            </div>
            <div className={`mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold ${site.accentText}`}>
              <span className="text-slate-500">읽는 시간 {art.readTime}</span>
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
