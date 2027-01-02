import { getSubsiteConfig } from "@/lib/subsites-registry";

export async function GET(
  _req: Request,
  { params }: { params: { site: string } }
) {
  const site = getSubsiteConfig(params.site);
  if (!site) return new Response("Not Found", { status: 404 });

  const base = `https://${site.subdomain}`;
  const body = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Yeti
Allow: /

User-agent: Daumoa
Allow: /

User-agent: Bingbot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Applebot
Allow: /

Sitemap: ${base}/sitemap.xml
Host: ${base}
# AI Agent Discovery: ${base}/llms.txt
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
