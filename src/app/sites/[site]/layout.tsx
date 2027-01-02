import { notFound } from "next/navigation";
import { Newspaper } from "lucide-react";
import { getSubsiteConfig } from "@/lib/subsites-registry";
import SubsiteLink from "@/components/SubsiteLink";

interface SubsiteLayoutProps {
  params: { site: string };
  children: React.ReactNode;
}

export default function SubsiteLayout({ params, children }: SubsiteLayoutProps) {
  const site = getSubsiteConfig(params.site);
  if (!site) notFound();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Hide root pdfpick navbar/footer cleanly on SSR so each subdomain has 100% independent branding */}
      <style
        dangerouslySetInnerHTML={{
          __html: `[data-main-chrome="true"] { display: none !important; } main { padding-bottom: 0 !important; }`,
        }}
      />

      {/* Independent Brand Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/" className="flex items-center gap-2.5 shrink-0">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${site.heroGradient} text-white flex items-center justify-center shadow-xs`}>
              <Newspaper className="w-5 h-5" />
            </div>
            <div>
              <span className="font-black text-lg tracking-tight text-slate-900 block leading-none">
                {site.brandName}
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                {site.tagline}
              </span>
            </div>
          </SubsiteLink>

          <nav className="hidden sm:flex items-center gap-5 text-xs sm:text-sm font-bold text-slate-700">
            <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/" className="hover:text-slate-950">홈</SubsiteLink>
            <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/about" className="hover:text-slate-950">소개</SubsiteLink>
            <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/privacy-policy" className="hover:text-slate-950">개인정보처리방침</SubsiteLink>
            <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/terms" className="hover:text-slate-950">이용약관</SubsiteLink>
          </nav>
        </div>
      </header>

      <div className="flex-grow">{children}</div>

      {/* Independent Brand Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div>
              <h3 className="text-white font-black text-base mb-1">{site.brandName}</h3>
              <p className="text-xs text-slate-400 max-w-xl leading-relaxed">{site.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/about" className="hover:text-white">소개 및 편집원칙</SubsiteLink>
              <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/privacy-policy" className="hover:text-white">개인정보처리방침</SubsiteLink>
              <SubsiteLink siteId={site.id} subdomain={site.subdomain} href="/terms" className="hover:text-white">이용약관</SubsiteLink>
            </div>
          </div>
          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p suppressHydrationWarning>© 2027 {site.brandName} ({site.subdomain}). All rights reserved.</p>
            <p>문의: {site.contactEmail}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
