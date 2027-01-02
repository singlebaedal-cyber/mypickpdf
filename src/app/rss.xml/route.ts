import { SITE_CONFIG } from "@/lib/seo-config";
import { GUIDE_ARTICLES } from "@/lib/guides-data";
import { DOCUMENT_TEMPLATES } from "@/lib/templates-data";
import { CALCULATORS } from "@/lib/calculators-data";
import { getAllNewsArticles } from "@/lib/news-articles";

function escapeCdata(text: string): string {
  return text.replace(/]]>/g, "]]]]><![CDATA[>");
}

export async function GET() {
  const baseUrl = SITE_CONFIG.domain;
  const nowUtc = new Date().toUTCString();

  const guideItems = [...GUIDE_ARTICLES]
    .reverse()
    .map((a) => ({
      title: a.title,
      link: `${baseUrl}/guides/${a.slug}`,
      description: a.summary,
      pubDate: new Date(a.updatedAt || a.publishedAt).toUTCString(),
    }));

  const templateItems = DOCUMENT_TEMPLATES.map((t) => ({
    title: `[무료 서식] ${t.shortTitle}`,
    link: `${baseUrl}/templates/${t.slug}`,
    description: t.seoDescription,
    pubDate: new Date("2027-01-02").toUTCString(),
  }));

  const calculatorItems = CALCULATORS.map((c) => ({
    title: `[무료 계산기] ${c.shortTitle}`,
    link: `${baseUrl}/calculators/${c.slug}`,
    description: c.seoDescription,
    pubDate: new Date("2027-01-02").toUTCString(),
  }));

  const newsItems = getAllNewsArticles().map((n) => ({
    title: `[생활·사회 인사이트] ${n.title}`,
    link: `${baseUrl}/news/${n.slug}`,
    description: n.summary,
    pubDate: new Date(n.updatedAt || n.publishedAt).toUTCString(),
  }));

  const allItems = [...newsItems, ...calculatorItems, ...templateItems, ...guideItems].slice(0, 100);

  const xmlItems = allItems
    .map(
      (item) => `    <item>
      <title><![CDATA[${escapeCdata(item.title)}]]></title>
      <link>${item.link}</link>
      <description><![CDATA[${escapeCdata(item.description)}]]></description>
      <guid>${item.link}</guid>
      <pubDate>${item.pubDate}</pubDate>
    </item>`
    )
    .join("\n");

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title><![CDATA[pdfpick (피디에프픽) - 무료 PDF 도구·한국 서식 20종·금융세무 계산기 & 실전 가이드]]></title>
    <link>${baseUrl}/</link>
    <description><![CDATA[서버 저장 0% 무료 PDF 도구, 한국 표준 서식 작성기, 2027 금융·세무 계산기 및 실무 가이드 피드]]></description>
    <language>ko</language>
    <lastBuildDate>${nowUtc}</lastBuildDate>
${xmlItems}
  </channel>
</rss>`;

  return new Response(rssXml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
