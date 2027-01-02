import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CALCULATORS, getCalculatorBySlug } from "@/lib/calculators-data";
import CalculatorEngineClient from "@/components/CalculatorEngineClient";

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return CALCULATORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const calc = getCalculatorBySlug(params.slug);
  if (!calc) return {};

  const url = `https://pdfpick.kr/calculators/${calc.slug}`;
  const ogImage = `https://pdfpick.kr/api/og?title=${encodeURIComponent(calc.name)}&subtitle=${encodeURIComponent(calc.seoDescription)}&badge=${encodeURIComponent(`무료 계산기 · ${calc.category}`)}`;

  return {
    title: calc.seoTitle,
    description: calc.seoDescription,
    keywords: [...calc.keywords, "pdfpick", "무료 계산기"],
    alternates: {
      canonical: url,
      languages: {
        "ko-KR": url,
        "x-default": url,
      },
    },
    openGraph: {
      title: `${calc.seoTitle} | pdfpick`,
      description: calc.seoDescription,
      url,
      siteName: "pdfpick",
      locale: "ko_KR",
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: calc.name }],
    },
  };
}

export default function CalculatorDetailPage({ params }: PageProps) {
  const calc = getCalculatorBySlug(params.slug);
  if (!calc) notFound();

  const url = `https://pdfpick.kr/calculators/${calc.slug}`;

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${calc.name} - pdfpick`,
    url,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Windows, macOS, Android, iOS, Web Browser",
    description: calc.seoDescription,
    inLanguage: "ko-KR",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "KRW",
      availability: "https://schema.org/InStock",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: "https://pdfpick.kr" },
      { "@type": "ListItem", position: 2, name: "금융·세무 계산기", item: "https://pdfpick.kr/calculators" },
      { "@type": "ListItem", position: 3, name: calc.name, item: url },
    ],
  };

  const faqSchema =
    calc.faqList.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: calc.faqList.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      <CalculatorEngineClient calculator={calc} />
    </>
  );
}
