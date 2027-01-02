import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SUBSITES, getSubsiteConfig, getSubsiteArticles } from "@/lib/subsites-registry";
import SubsiteHomeClient from "@/components/SubsiteHomeClient";

interface PageProps {
  params: { site: string };
}

export async function generateStaticParams() {
  return SUBSITES.map((s) => ({ site: s.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const site = getSubsiteConfig(params.site);
  if (!site) return {};

  const url = `https://${site.subdomain}`;
  return {
    title: {
      absolute: `${site.brandName} - ${site.tagline}`,
    },
    description: site.description,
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
  return <SubsiteHomeClient site={site} articles={articles} />;
}
