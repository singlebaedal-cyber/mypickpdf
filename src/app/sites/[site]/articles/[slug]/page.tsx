import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calendar, Clock, CheckCircle2, ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import {
  SUBSITES,
  getSubsiteConfig,
  getSubsiteArticles,
  getSubsiteArticleBySlug,
} from "@/lib/subsites-registry";
import SubsiteMarkdown from "@/components/SubsiteMarkdown";
import SubsiteLink from "@/components/SubsiteLink";
import AdBanner from "@/components/AdBanner";
import FaqSection from "@/components/FaqSection";

interface PageProps {
  params: { site: string; slug: string };
}

export async function generateStaticParams() {
  const params: { site: string; slug: string }[] = [];
  for (const s of SUBSITES) {
    for (const a of getSubsiteArticles(s.id)) {
      params.push({ site: s.id, slug: a.slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const site = getSubsiteConfig(params.site);
  const article = site ? getSubsiteArticleBySlug(site.id, params.slug) : undefined;
  if (!site || !article) return {};

  const url = `https://${site.subdomain}/articles/${article.slug}`;
  return {
    title: {
      absolute: `${article.title} | ${site.brandName}`,
    },
    description: article.summary,
    keywords: article.tags,
    alternates: { canonical: url },
    openGraph: {
      title: `${article.title} | ${site.brandName}`,
      description: article.summary,
      url,
      siteName: site.brandName,
      locale: "ko_KR",
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
    },
  };
}

export default function SubsiteArticlePage({ params }: PageProps) {
  const site = getSubsiteConfig(params.site);
  const article = site ? getSubsiteArticleBySlug(site.id, params.slug) : undefined;
  if (!site || !article) notFound();

  const related = getSubsiteArticles(site.id)
    .filter((a) => a.slug !== article.slug)
    .slice(0, 4);

  const url = `https://${site.subdomain}/articles/${article.slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Organization", name: site.brandName },
    publisher: { "@type": "Organization", name: site.brandName },
    mainEntityOfPage: url,
  };

  const faqSchema =
    article.faqList.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faqList.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: site.brandName, item: `https://${site.subdomain}` },
      { "@type": "ListItem", position: 2, name: article.title, item: url },
    ],
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}

      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6">
        <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/" className="hover:text-slate-700">
          {site.brandName}
        </SubsiteLink>
        <span>/</span>
        <span className="text-slate-600">{article.category}</span>
        <span>/</span>
        <span className="text-slate-800 font-bold truncate max-w-[240px]">{article.title}</span>
      </nav>

      <header className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm mb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs mb-4">
          <span className={`px-3 py-1 rounded-full border font-black ${site.accentBadge}`}>
            {article.category}
          </span>
          <span className="text-slate-400 inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> {article.updatedAt}
          </span>
          <span className="text-slate-400 inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> 읽는 시간 {article.readTime}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-4 [word-break:keep-all]">
          {article.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{article.summary}</p>

        {article.keyTakeaways && article.keyTakeaways.length > 0 && (
          <div className="mt-6 p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3">
              📌 3줄 핵심 요약
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              {article.keyTakeaways.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${site.accentText}`} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      <AdBanner format="horizontal" />

      <article className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm mb-8">
        <SubsiteMarkdown content={article.content} />

        {article.sources && article.sources.length > 0 && (
          <div className="mt-8 pt-5 border-t border-slate-100 text-xs text-slate-500">
            <strong className="text-slate-700">참고 출처:</strong> {article.sources.join(" · ")}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <span key={tag} className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
              #{tag}
            </span>
          ))}
        </div>
      </article>

      <AdBanner format="responsive" />

      {article.faqList.length > 0 && (
        <FaqSection
          items={article.faqList}
          title="자주 묻는 질문 (FAQ)"
          subtitle="핵심 궁금증만 정리했습니다."
          includeSchema={false}
        />
      )}

      {related.length > 0 && (
        <section className="my-10">
          <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
            <BookOpen className={`w-5 h-5 ${site.accentText}`} />
            <span>{site.brandName} 추천 글</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((rel) => (
              <SubsiteLink
                key={rel.slug}
                siteId={site.id}
                subdomain={site.subdomain}
                href={`/articles/${rel.slug}`}
                className={`p-5 rounded-2xl bg-white border border-slate-200 ${site.accentBorder} hover:shadow-md transition-all flex flex-col justify-between`}
              >
                <div>
                  <span className="text-[10px] font-extrabold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md inline-block mb-2">
                    {rel.category}
                  </span>
                  <h4 className="text-sm font-black text-slate-900 line-clamp-2 mb-1">{rel.title}</h4>
                </div>
                <span className={`text-xs font-bold inline-flex items-center gap-1 mt-3 ${site.accentText}`}>
                  <span>읽어보기</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </SubsiteLink>
            ))}
          </div>
        </section>
      )}

      <div className="text-center">
        <SubsiteLink
          siteId={site.id}
          subdomain={site.subdomain}
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{site.brandName} 홈으로</span>
        </SubsiteLink>
      </div>
    </div>
  );
}
