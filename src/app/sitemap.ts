import { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/seo-config";
import { GUIDE_ARTICLES } from "@/lib/guides-data";
import { DOCUMENT_TEMPLATES } from "@/lib/templates-data";
import { CALCULATORS } from "@/lib/calculators-data";
import { getAllNewsArticles } from "@/lib/news-articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.domain;

  const coreRoutes = [
    { url: "", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/pdf-to-hwp", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/edit-pdf", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/merge-pdf", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/compress-pdf", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/split-pdf", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/translate-pdf", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/rotate-pdf", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/ocr-pdf", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/add-page-numbers", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/add-watermark", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/organize-pdf", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/protect-pdf", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/unlock-pdf", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/compare-pdf", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/crop-pdf", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/sign-pdf", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/pdf-metadata", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/flatten-pdf", priority: 0.9, changeFrequency: "weekly" as const },
    
    // Video & Media Tools
    { url: "/compress-image", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/compress-video", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/video-to-gif", priority: 0.9, changeFrequency: "weekly" as const },
    
    // To PDF
    { url: "/hwp-to-pdf", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/image-to-pdf", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/word-to-pdf", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/powerpoint-to-pdf", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/excel-to-pdf", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/html-to-pdf", priority: 0.85, changeFrequency: "weekly" as const },

    // From PDF
    { url: "/pdf-to-image", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/extract-images", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/pdf-to-word", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/pdf-to-powerpoint", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/pdf-to-excel", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/pdf-to-pdfa", priority: 0.85, changeFrequency: "weekly" as const },

    // Commercial & B2B Products
    { url: "/desktop", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/enterprise", priority: 0.9, changeFrequency: "weekly" as const },

    // High-CPC Interactive Hubs (Templates, Calculators & Social Insight Magazine)
    { url: "/templates", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/calculators", priority: 0.95, changeFrequency: "weekly" as const },
    { url: "/news", priority: 0.95, changeFrequency: "daily" as const },

    // Guides & Knowledge Hub
    { url: "/guides", priority: 0.95, changeFrequency: "daily" as const },

    // Policy
    { url: "/privacy-policy", priority: 0.5, changeFrequency: "monthly" as const },
    { url: "/terms", priority: 0.5, changeFrequency: "monthly" as const },
    { url: "/contact", priority: 0.5, changeFrequency: "monthly" as const },
  ];

  const CORE_LAST_MODIFIED = new Date("2027-01-02");

  const coreEntries: MetadataRoute.Sitemap = coreRoutes.map((route) => ({
    url: `${baseUrl}${route.url}`,
    lastModified: CORE_LAST_MODIFIED,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const guideEntries: MetadataRoute.Sitemap = GUIDE_ARTICLES.map((article) => ({
    url: `${baseUrl}/guides/${article.slug}`,
    lastModified: new Date(article.updatedAt || article.publishedAt),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const templateEntries: MetadataRoute.Sitemap = DOCUMENT_TEMPLATES.map((tpl) => ({
    url: `${baseUrl}/templates/${tpl.slug}`,
    lastModified: CORE_LAST_MODIFIED,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const calculatorEntries: MetadataRoute.Sitemap = CALCULATORS.map((calc) => ({
    url: `${baseUrl}/calculators/${calc.slug}`,
    lastModified: CORE_LAST_MODIFIED,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const newsEntries: MetadataRoute.Sitemap = getAllNewsArticles().map((art) => ({
    url: `${baseUrl}/news/${art.slug}`,
    lastModified: new Date(art.updatedAt || art.publishedAt),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  return [...coreEntries, ...newsEntries, ...templateEntries, ...calculatorEntries, ...guideEntries];
}
