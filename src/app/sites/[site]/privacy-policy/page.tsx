import { notFound } from "next/navigation";
import { getSubsiteConfig } from "@/lib/subsites-registry";

export default function SubsitePrivacyPage({ params }: { params: { site: string } }) {
  const site = getSubsiteConfig(params.site);
  if (!site) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-4 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">개인정보처리방침</h1>
        <p>{site.brandName}({site.subdomain})은 회원가입 없이 모든 정보를 열람할 수 있으며 방문자의 개인정보를 직접 수집하지 않습니다.</p>
        <h2 className="text-base font-black text-slate-900 pt-2">Google AdSense 쿠키 안내</h2>
        <p>
          본 사이트는 Google AdSense 광고를 게재할 수 있으며, Google 및 제3자 광고 파트너는 방문 기록을 바탕으로 맞춤 광고를 제공하기 위해 쿠키를 사용할 수 있습니다. 방문자는 Google 광고 설정에서 맞춤 광고를 언제든 해제할 수 있습니다.
        </p>
        <p className="text-xs text-slate-500 pt-2">문의: {site.contactEmail}</p>
      </div>
    </div>
  );
}
