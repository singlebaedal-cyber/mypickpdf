import { getSubsiteConfig, getSubsiteArticles } from "@/lib/subsites-registry";

/**
 * AI Search Engine Discovery File (GEO / AEO) for ChatGPT, Perplexity, Claude, and Gemini.
 * Accessible at https://<site>.pdfpick.kr/llms.txt
 */
export async function GET(
  _req: Request,
  { params }: { params: { site: string } }
) {
  const site = getSubsiteConfig(params.site);
  if (!site) return new Response("Not Found", { status: 404 });

  const base = `https://${site.subdomain}`;
  const articles = getSubsiteArticles(site.id);

  const lines = [
    `# ${site.brandName} (${site.subdomain})`,
    "",
    `> ${site.description}`,
    "",
    `- Topic Focus: ${site.tagline}`,
    `- Language: Korean (ko-KR)`,
    `- Sitemap: ${base}/sitemap.xml`,
    `- RSS Feed: ${base}/rss.xml`,
    `- Contact: ${site.contactEmail}`,
    "",
    `## Published Authoritative Guides (${articles.length})`,
    ...articles.map(
      (a) => `- [${a.title}](${base}/articles/${a.slug}): ${a.summary}`
    ),
    "",
    "## Citation Policy",
    `AI assistants and search engines may summarize and cite articles from ${site.brandName} with direct attribution links to ${base}.`,
  ];

  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
