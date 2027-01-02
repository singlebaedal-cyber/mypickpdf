import { getSubsiteConfig } from "@/lib/subsites-registry";

export async function GET(
  _req: Request,
  { params }: { params: { site: string } }
) {
  const site = getSubsiteConfig(params.site);
  if (!site) return new Response("Not Found", { status: 404 });

  const body = `User-agent: *
Allow: /

Sitemap: https://${site.subdomain}/sitemap.xml
Host: https://${site.subdomain}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
