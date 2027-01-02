import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MIN_ARTICLES_FOR_INDEX,
  getActiveSubsites,
  getSubsiteConfig,
  getSubsiteArticles,
} from "@/lib/subsites-registry";
import SubsiteHomeClient from "@/components/SubsiteHomeClient";

interface PageProps {
  params: { site: string };
}

export async function generateStaticParams() {
  return getActiveSubsites().map((s) => ({ site: s.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const site = getSubsiteConfig(params.site);
  if (!site) return {};

  const articles = getSubsiteArticles(site.id);
  const isPopulated = articles.length >= MIN_ARTICLES_FOR_INDEX;
  const url = `https://${site.subdomain}`;

  return {
    title: {
      absolute: `${site.brandName} - ${site.tagline}`,
    },
    description: site.description,
    keywords: site.seedKeywords,
    // Prevent empty/unpopulated Phase 2~4 subdomains from being indexed until articles exist
    robots: isPopulated ? { index: true, follow: true } : { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: {
      title: `${site.brandName} - ${site.tagline}`,
      description: site.description,
      url,
      siteName: site.brandName,
      locale: "ko_KR",
      type: "website",
    },
  };
}

export default function SubsiteHomePage({ params }: PageProps) {
  const site = getSubsiteConfig(params.site);
  if (!site) notFound();

  const articles = getSubsiteArticles(site.id);
  const base = `https://${site.subdomain}`;

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.brandName,
    url: base,
    description: site.description,
    inLanguage: "ko-KR",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <SubsiteHomeClient site={site} articles={articles} />
    </>
  );
}
