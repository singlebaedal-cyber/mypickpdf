"use client";

import { useState } from "react";
import ToolHeader from "@/components/ToolHeader";
import HowToSection from "@/components/HowToSection";
import FaqSection from "@/components/FaqSection";
import AdBanner from "@/components/AdBanner";
import ProcessingOverlay from "@/components/ProcessingOverlay";
import MascotActionNotice from "@/components/MascotActionNotice";
import { htmlToPdf, downloadBlob } from "@/lib/pdf-utils";
import { Code2, Download, CheckCircle, Upload, Eye, FileText } from "lucide-react";

const HTML_TEMPLATES: { id: string; label: string; html: string }[] = [
  {
    id: "report",
    label: "업무 보고서",
    html: `<h1>2026년 4분기 프로젝트 추진 보고서</h1>
<p><strong>작성일:</strong> 2026-12-29 &nbsp;|&nbsp; <strong>작성자:</strong> 기획운영팀</p>
<hr />
<h2>1. 주요 추진 실적</h2>
<ul>
  <li>브라우저 로컬 기반 문서 변환 엔진 고도화 완료 (보안 사고 0건)</li>
  <li>구버전 한글(.hwp) 표 및 이미지 파싱 정확도 대폭 개선</li>
  <li>스캔 PDF 검색 가능 레이어(Searchable PDF) 및 AES-256 암호화 적용</li>
</ul>
<h2>2. 항목별 성과 요약</h2>
<table border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse;">
  <tr style="background:#f1f5f9;"><th>구분</th><th>목표</th><th>실적</th><th>달성률</th></tr>
  <tr><td>변환 성공률</td><td>98%</td><td>99.4%</td><td>101.4%</td></tr>
  <tr><td>초기 로딩 속도</td><td>300 kB 이하</td><td>209 kB</td><td>달성</td></tr>
</table>
<blockquote>※ 본 문서는 pdfpick HTML → PDF 실시간 렌더링 엔진으로 생성되었습니다.</blockquote>`,
  },
  {
    id: "quote",
    label: "견적서 / 거래명세서",
    html: `<h1>견 적 서 (QUOTATION)</h1>
<p><strong>수신:</strong> (주)고객사 담당자 귀하 &nbsp;|&nbsp; <strong>견적일자:</strong> 2026-12-29</p>
<hr />
<table border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse;">
  <tr style="background:#f1f5f9;"><th>품목</th><th>규격</th><th>수량</th><th>단가(원)</th><th>금액(원)</th></tr>
  <tr><td>웹 시스템 구축</td><td>Next.js 반응형</td><td>1</td><td>3,000,000</td><td>3,000,000</td></tr>
  <tr><td>클라우드 최적화</td><td>성능 및 SEO</td><td>1</td><td>800,000</td><td>800,000</td></tr>
  <tr style="background:#f8fafc;"><td colspan="4"><strong>합계 (부가세 별도)</strong></td><td><strong>3,800,000</strong></td></tr>
</table>
<p>유효기간: 발행일로부터 30일 이내</p>`,
  },
  {
    id: "resume",
    label: "깔끔한 이력서",
    html: `<h1>홍길동 (Hong Gildong)</h1>
<p>프론트엔드 · 풀스택 개발자 &nbsp;|&nbsp; email@example.com &nbsp;|&nbsp; 010-0000-0000</p>
<hr />
<h2>핵심 역량</h2>
<ul>
  <li>TypeScript, React, Next.js 기반 고성능 웹 애플리케이션 설계 및 운영</li>
  <li>WebAssembly 및 클라이언트 로컬 파일 처리 최적화 경험</li>
</ul>
<h2>경력 사항</h2>
<table border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse;">
  <tr style="background:#f1f5f9;"><th>기간</th><th>소속</th><th>담당 업무</th></tr>
  <tr><td>2023.03 ~ 현재</td><td>테크스튜디오</td><td>문서 변환 플랫폼 프론트엔드 리드</td></tr>
  <tr><td>2021.01 ~ 2023.02</td><td>웹솔루션즈</td><td>SaaS 대시보드 및 디자인 시스템 구축</td></tr>
</table>`,
  },
];

export default function HtmlToPdfPage() {
  const [htmlCode, setHtmlCode] = useState<string>(HTML_TEMPLATES[0].html);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pdfBlob, setPdfBlob] = useState<Uint8Array | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setHtmlCode(reader.result as string);
        setPdfBlob(null);
      };
      reader.readAsText(file);
    }
  };

  const handleConvert = async () => {
    if (!htmlCode.trim()) {
      alert("변환할 HTML 코드를 입력해 주세요.");
      return;
    }

    try {
      setIsProcessing(true);
      setProgress(20);

      const result = await htmlToPdf(htmlCode, (p) => setProgress(p));
      setPdfBlob(result);
      setIsProcessing(false);

      downloadBlob(result, `html_document_${Date.now()}.pdf`);
    } catch (err) {
      console.error(err);
      alert("HTML 변환 중 오류가 발생했습니다.");
      setIsProcessing(false);
    }
  };

  const previewDoc = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Malgun Gothic", "Noto Sans KR", sans-serif; color: #1e293b; line-height: 1.6; padding: 20px; margin: 0; font-size: 13px; }
  h1 { font-size: 20px; margin: 0 0 10px; color: #0f172a; }
  h2 { font-size: 15px; margin: 16px 0 8px; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 12px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #f1f5f9; font-weight: 700; }
  blockquote { border-left: 3px solid #2563eb; margin: 12px 0; padding: 6px 12px; background: #f8fafc; color: #475569; }
  hr { border: 0; border-top: 1px solid #cbd5e1; margin: 12px 0; }
</style>
</head>
<body>${htmlCode}</body>
</html>`;

  const howToSteps = [
    {
      step: 1,
      title: "HTML 입력, 템플릿 선택 또는 파일 업로드",
      desc: "HTML 코드를 붙여넣거나, 기본 제공되는 보고서·견적서·이력서 템플릿 또는 .html 파일을 불러옵니다.",
    },
    {
      step: 2,
      title: "실시간 미리보기 확인",
      desc: "우측 실시간 미리보기 창에서 제목·표·목록·인용구 배치를 바로 확인하고 수정합니다.",
    },
    {
      step: 3,
      title: "A4 PDF 즉시 저장",
      desc: "한글 폰트가 완벽 보존된 인쇄용 PDF 문서를 1초 만에 다운로드합니다.",
    },
  ];

  const faqItems = [
    {
      question: "한글이나 표(table), 셀 병합(colspan)도 깨지지 않나요?",
      answer: "네! 브라우저 네이티브 한글 폰트와 고해상도 캔버스 표 렌더링 엔진을 사용하여 한글 깨짐 없이 표·셀 병합·인용구·구분선까지 깔끔하게 A4 PDF로 저장됩니다.",
    },
    {
      question: "실시간 미리보기에서 스크립트가 실행되어 보안상 위험하지 않나요?",
      answer: "미리보기 창은 HTML5 iframe sandbox로 스크립트 실행이 완전 차단되어 있어 외부 HTML 파일을 불러와도 안전합니다.",
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <ToolHeader toolKey="html_to_pdf" tag="실시간 미리보기 · 한글 표 완벽 지원" />

      <AdBanner format="horizontal" />

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mr-2">
              <Code2 className="w-5 h-5 text-rose-600" /> HTML 코드 편집기
            </h3>
            {HTML_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setHtmlCode(tpl.html);
                  setPdfBlob(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1 transition-colors"
              >
                <FileText className="w-3 h-3" />
                <span>{tpl.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 border transition-colors ${
                showPreview
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showPreview ? "미리보기 숨기기" : "실시간 미리보기"}</span>
            </button>

            <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors">
              <Upload className="w-4 h-4" />
              <span>.html 불러오기</span>
              <input type="file" accept=".html,.htm" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Split Editor + Live Preview */}
        <div className={`grid grid-cols-1 ${showPreview ? "lg:grid-cols-2" : ""} gap-5`}>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500">HTML 마크업 소스</label>
            <textarea
              rows={15}
              value={htmlCode}
              onChange={(e) => setHtmlCode(e.target.value)}
              placeholder="<html><body><h1>제목</h1><p>내용...</p></body></html>"
              className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 font-mono text-xs leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
          </div>

          {showPreview && (
            <div className="space-y-1.5 flex flex-col">
              <label className="text-xs font-bold text-indigo-600 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                <span>실시간 문서 미리보기 (샌드박스 보안 적용)</span>
              </label>
              <iframe
                title="HTML Live Preview"
                sandbox=""
                srcDoc={previewDoc}
                className="w-full flex-1 min-h-[320px] rounded-2xl bg-white border border-slate-200 shadow-inner"
              />
            </div>
          )}
        </div>

        <MascotActionNotice
          mood="ready"
          title="HTML 코드와 실시간 미리보기를 확인해 주세요!"
          description="작성된 HTML 문서(제목·표·셀 병합·목록·인용구)를 한글이 깨지지 않는 고화질 A4 PDF로 즉시 렌더링합니다."
          actionHint="아래 [PDF로 변환 시작] 버튼을 눌러주세요!"
        />

        <div className="flex justify-end">
          <button
            onClick={handleConvert}
            className="w-full sm:w-auto px-10 py-4 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-all hover:scale-105"
          >
            <Code2 className="w-5 h-5" />
            <span>PDF로 변환 시작</span>
          </button>
        </div>

        {pdfBlob && (
          <div className="space-y-4 animate-in fade-in">
            <MascotActionNotice
              mood="hooray"
              title="HTML ➔ PDF 렌더링이 완료되었습니다!"
              description="웹페이지 코드가 고품질 전자문서로 생성되었습니다. 내 컴퓨터에 바로 저장하세요."
              actionHint="아래 [PDF 다시 다운로드] 버튼을 눌러 저장하세요!"
            />
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                <div>
                  <h4 className="font-extrabold text-emerald-900">HTML이 PDF로 성공적으로 변환되었습니다!</h4>
                  <p className="text-xs text-emerald-700">다운로드가 시작되지 않았다면 버튼을 클릭하세요.</p>
                </div>
              </div>
              <button
                onClick={() => downloadBlob(pdfBlob, `html_converted_${Date.now()}.pdf`)}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-2 shrink-0 hover:scale-105 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>PDF 다시 다운로드</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <AdBanner format="horizontal" />
      <HowToSection toolName="HTML ➔ PDF 변환" steps={howToSteps} />
      <AdBanner format="responsive" />
      <FaqSection
        title="HTML PDF 변환 자주 묻는 질문"
        subtitle="웹 코드를 PDF로 변환하는 방법에 관한 안내입니다."
        items={faqItems}
      />

      <ProcessingOverlay
        isProcessing={isProcessing}
        progress={progress}
        message="HTML 코드를 A4 전자문서로 렌더링하고 있습니다..."
      />
    </div>
  );
}
