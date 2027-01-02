import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, CheckCircle2, ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { getAllNewsArticles, getNewsArticleBySlug, getRelatedNewsArticles } from "@/lib/news-articles";
import NewsMarkdown from "@/components/NewsMarkdown";
import AdBanner from "@/components/AdBanner";
import FaqSection from "@/components/FaqSection";

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return getAllNewsArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const article = getNewsArticleBySlug(params.slug);
  if (!article) return {};

  const url = `https://pdfpick.kr/news/${article.slug}`;
  const ogImage = `https://pdfpick.kr/api/og?title=${encodeURIComponent(article.title)}&subtitle=${encodeURIComponent(article.summary)}&badge=${encodeURIComponent(`사회·생활 인사이트 · ${article.category}`)}`;

  return {
    title: article.title,
    description: article.summary,
    keywords: article.tags,
    alternates: { canonical: url },
    openGraph: {
      title: `${article.title} | pdfpick 인사이트`,
      description: article.summary,
      url,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      locale: "ko_KR",
      siteName: "pdfpick",
      images: [{ url: ogImage, width: 1200, height: 630, alt: article.title }],
    },
  };
}

export default function NewsDetailPage({ params }: PageProps) {
  const article = getNewsArticleBySlug(params.slug);
  if (!article) notFound();

  const related = getRelatedNewsArticles(article, 4);
  const url = `https://pdfpick.kr/news/${article.slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Organization", name: "pdfpick 생활경제 인사이트팀" },
    publisher: {
      "@type": "Organization",
      name: "pdfpick",
      logo: { "@type": "ImageObject", url: "https://pdfpick.kr/icon.png" },
    },
    mainEntityOfPage: url,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: "https://pdfpick.kr" },
      { "@type": "ListItem", position: 2, name: "생활·사회 인사이트", item: "https://pdfpick.kr/news" },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ],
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}

      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6">
        <Link href="/" className="hover:text-slate-700">홈</Link>
        <span>/</span>
        <Link href="/news" className="hover:text-slate-700">생활·사회 인사이트</Link>
        <span>/</span>
        <span className="text-slate-800 font-bold truncate max-w-[240px]">{article.title}</span>
      </nav>

      <header className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm mb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs mb-4">
          <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-black">
            {article.category}
          </span>
          <span className="text-slate-400 inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> 업데이트: {article.updatedAt}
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
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      <AdBanner format="horizontal" />

      <article className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm mb-8">
        <NewsMarkdown content={article.content} />

        {article.sources && article.sources.length > 0 && (
          <div className="mt-8 pt-5 border-t border-slate-100 text-xs text-slate-500">
            <strong className="text-slate-700">참고 및 출처:</strong> {article.sources.join(" · ")}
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
          subtitle="핵심 궁금증만 빠르게 정리했습니다."
          includeSchema={false}
        />
      )}

      <section className="my-10">
        <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" />
          <span>함께 보면 좋은 생활·정책 인사이트</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {related.map((rel) => (
            <Link
              key={rel.slug}
              href={`/news/${rel.slug}`}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md inline-block mb-2">
                  {rel.category}
                </span>
                <h4 className="text-sm font-black text-slate-900 line-clamp-2 mb-1">{rel.title}</h4>
              </div>
              <span className="text-xs font-bold text-blue-600 inline-flex items-center gap-1 mt-3">
                <span>읽어보기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="text-center">
        <Link
          href="/news"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>생활·사회 인사이트 전체 목록</span>
        </Link>
      </div>
    </div>
  );
}
