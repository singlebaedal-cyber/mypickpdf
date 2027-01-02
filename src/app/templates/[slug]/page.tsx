import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DOCUMENT_TEMPLATES, getTemplateBySlug } from "@/lib/templates-data";
import TemplateBuilderClient from "@/components/TemplateBuilderClient";

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return DOCUMENT_TEMPLATES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const template = getTemplateBySlug(params.slug);
  if (!template) return {};

  const url = `https://pdfpick.kr/templates/${template.slug}`;
  const ogImage = `https://pdfpick.kr/api/og?title=${encodeURIComponent(template.name)}&subtitle=${encodeURIComponent(template.seoDescription)}&badge=${encodeURIComponent(`무료 서식 · ${template.category}`)}`;

  return {
    title: template.seoTitle,
    description: template.seoDescription,
    keywords: [...template.keywords, "pdfpick", "무료 PDF 서식"],
    alternates: {
      canonical: url,
      languages: {
        "ko-KR": url,
        "x-default": url,
      },
    },
    openGraph: {
      title: `${template.seoTitle} | pdfpick`,
      description: template.seoDescription,
      url,
      siteName: "pdfpick",
      locale: "ko_KR",
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: template.name }],
    },
  };
}

export default function TemplateDetailPage({ params }: PageProps) {
  const template = getTemplateBySlug(params.slug);
  if (!template) notFound();

  const url = `https://pdfpick.kr/templates/${template.slug}`;

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${template.name} 무료 작성기 - pdfpick`,
    url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Windows, macOS, Android, iOS, Web Browser",
    description: template.seoDescription,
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
      { "@type": "ListItem", position: 2, name: "무료 서식 생성기", item: "https://pdfpick.kr/templates" },
      { "@type": "ListItem", position: 3, name: template.name, item: url },
    ],
  };

  const faqSchema =
    template.faqList.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: template.faqList.map((f) => ({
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
      <TemplateBuilderClient template={template} />
    </>
  );
}
