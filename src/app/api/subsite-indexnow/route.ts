import { NextRequest, NextResponse } from "next/server";
import { getActiveSubsites, getSubsiteConfig, getSubsiteArticles } from "@/lib/subsites-registry";

const INDEXNOW_KEY = "pdfpick8f9a2b3c4d5e6f7a8b9c0d1e2f3a4b5c";

export async function GET(req: NextRequest) {
  const target = (req.nextUrl.searchParams.get("site") || "all").toLowerCase();
  const list = target === "all" ? getActiveSubsites() : [getSubsiteConfig(target)].filter(Boolean);

  if (list.length === 0) {
    return NextResponse.json({ error: "Unknown subsite id" }, { status: 404 });
  }

  const summary = [];
  for (const site of list) {
    if (!site) continue;
    const base = `https://${site.subdomain}`;
    const articles = getSubsiteArticles(site.id);
    const urlList = [base, ...articles.map((a) => `${base}/articles/${a.slug}`)];

    const payload = {
      host: site.subdomain,
      key: INDEXNOW_KEY,
      keyLocation: `${base}/${INDEXNOW_KEY}.txt`,
      urlList,
    };

    const endpoints = [
      "https://api.indexnow.org/indexnow",
      "https://www.bing.com/indexnow",
      "https://searchadvisor.naver.com/indexnow",
    ];

    const results = await Promise.all(
      endpoints.map(async (endpoint) => {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=utf-8" },
            body: JSON.stringify(payload),
          });
          return { endpoint, status: res.status, ok: res.status >= 200 && res.status < 300 };
        } catch (err: any) {
          return { endpoint, status: 500, ok: false, error: err?.message || String(err) };
        }
      })
    );

    summary.push({ site: site.subdomain, count: urlList.length, results });
  }

  return NextResponse.json({ success: true, sitesProcessed: summary.length, summary });
}
