import { getSubsiteConfig, getSubsiteArticles } from "@/lib/subsites-registry";

export async function GET(
  _req: Request,
  { params }: { params: { site: string } }
) {
  const site = getSubsiteConfig(params.site);
  if (!site) return new Response("Not Found", { status: 404 });

  const base = `https://${site.subdomain}`;
  const articles = getSubsiteArticles(site.id);
  const today = "2027-01-02";

  const urls = [
    { loc: base, lastmod: today, priority: "1.0" },
    { loc: `${base}/about`, lastmod: today, priority: "0.5" },
    { loc: `${base}/privacy-policy`, lastmod: today, priority: "0.4" },
    { loc: `${base}/terms`, lastmod: today, priority: "0.4" },
    ...articles.map((a) => ({
      loc: `${base}/articles/${a.slug}`,
      lastmod: a.updatedAt || a.publishedAt || today,
      priority: "0.9",
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
