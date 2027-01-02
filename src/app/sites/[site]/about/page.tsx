import { notFound } from "next/navigation";
import { getSubsiteConfig } from "@/lib/subsites-registry";

export default function SubsiteAboutPage({ params }: { params: { site: string } }) {
  const site = getSubsiteConfig(params.site);
  if (!site) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-4 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{site.brandName} 소개 및 편집 원칙</h1>
        <p>{site.description}</p>
        <p>
          본 사이트는 정부 부처 및 공식 기관의 공개 자료를 바탕으로 독자가 실생활에서 바로 활용할 수 있는
          비교표, 신청 절차, 자주 묻는 질문(FAQ)을 정리하여 제공합니다.
        </p>
        <p className="text-xs text-slate-500 pt-2">편집 및 정정 문의: {site.contactEmail}</p>
      </div>
    </div>
  );
}
