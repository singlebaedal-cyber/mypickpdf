import { getSubsiteConfig, getSubsiteArticles } from "@/lib/subsites-registry";

function escapeCdata(text: string): string {
  return text.replace(/]]>/g, "]]]]><![CDATA[>");
}

export async function GET(
  _req: Request,
  { params }: { params: { site: string } }
) {
  const site = getSubsiteConfig(params.site);
  if (!site) return new Response("Not Found", { status: 404 });

  const base = `https://${site.subdomain}`;
  const articles = getSubsiteArticles(site.id);

  const items = articles
    .map(
      (a) => `    <item>
      <title><![CDATA[${escapeCdata(a.title)}]]></title>
      <link>${base}/articles/${a.slug}</link>
      <description><![CDATA[${escapeCdata(a.summary)}]]></description>
      <guid>${base}/articles/${a.slug}</guid>
      <pubDate>${new Date(a.updatedAt || a.publishedAt).toUTCString()}</pubDate>
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title><![CDATA[${escapeCdata(site.brandName)} - ${escapeCdata(site.tagline)}]]></title>
    <link>${base}/</link>
    <description><![CDATA[${escapeCdata(site.description)}]]></description>
    <language>ko</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
