import type { Metadata } from "next";

export interface ToolSeoData {
  title: string;
  description: string;
  canonical: string;
  keywords: string[];
}

export const TOOLS_SEO_MAP: Record<string, ToolSeoData> = {
  "merge-pdf": {
    title: "PDF 합치기 무료 - 여러 PDF 파일 하나로 병합 (설치X·서버저장 0%)",
    description:
      "프로그램 설치나 로그인 없이 웹 브라우저에서 1초 만에 여러 PDF 파일을 원하는 순서로 하나로 합치세요. 100% 로컬 처리로 이력서·계약서·회사 기밀 문서를 완벽 보호하는 무료 PDF 병합기.",
    canonical: "https://pdfpick.kr/merge-pdf",
    keywords: [
      "PDF 합치기",
      "PDF 병합",
      "PDF 하나로 합치기",
      "PDF 합치기 무료",
      "PDF 파일 합치기 사이트",
      "프로그램 없이 PDF 합치기",
      "이력서 포트폴리오 PDF 합치기",
    ],
  },
  "split-pdf": {
    title: "PDF 나누기 무료 - 원하는 페이지만 추출·삭제·낱장 분할",
    description:
      "대용량 PDF에서 필요한 특정 페이지만 쏙 골라 추출하거나 불필요한 빈 페이지를 삭제하세요. 로그인이나 설치 없이 썸네일을 보며 안전하고 빠르게 나누는 무료 PDF 분할 도구.",
    canonical: "https://pdfpick.kr/split-pdf",
    keywords: [
      "PDF 나누기",
      "PDF 분할",
      "PDF 페이지 추출",
      "PDF 특정 페이지 저장",
      "PDF 페이지 삭제",
      "PDF 낱장 분리",
      "무료 PDF 자르기",
    ],
  },
  "compress-pdf": {
    title: "PDF 용량 줄이기 무료 - 화질 저하 없이 대용량 PDF 80% 초고속 압축",
    description:
      "글자와 표 깨짐 없이 PDF 파일 크기만 최대 80% 줄이세요. 이메일 대용량 첨부, 정부24·나라장터·채용 사이트 제출용 PDF 용량 축소. 서버 전송 없는 100% 안전한 무료 PDF 압축기.",
    canonical: "https://pdfpick.kr/compress-pdf",
    keywords: [
      "PDF 용량 줄이기",
      "PDF 압축",
      "대용량 PDF 압축",
      "PDF 용량 축소 무료",
      "이메일 첨부 PDF 용량 줄이기",
      "정부24 PDF 용량 줄이기",
      "화질 저하 없이 PDF 압축",
    ],
  },
  "edit-pdf": {
    title: "무료 PDF 편집기 - PDF 도장 찍기·전자서명 넣기·주민번호 가리기·텍스트 수정",
    description:
      "프로그램 설치 없이 브라우저에서 바로 쓰는 무료 온라인 PDF 편집기! 계약서 투명 도장 찍기, 자필 전자서명 넣기, 주민등록번호·개인정보 가리기(화이트아웃), 글자 수정 및 형광펜 기능을 무료로 이용하세요.",
    canonical: "https://pdfpick.kr/edit-pdf",
    keywords: [
      "PDF 편집",
      "무료 PDF 편집기",
      "PDF 도장 찍기",
      "PDF 서명 넣기",
      "PDF 전자서명 무료",
      "PDF 주민번호 가리기",
      "PDF 개인정보 마스킹",
      "PDF 화이트아웃",
      "PDF 글자 수정",
    ],
  },
  "translate-pdf": {
    title: "PDF 번역기 무료 - 영어 논문·계약서 서식 유지 번역 및 좌우 대조본 만들기",
    description:
      "해외 영어 논문, 원서, 영문 계약서, 일본어·중국어 매뉴얼 PDF를 원본 레이아웃 그대로 번역하세요. 원문과 번역문을 한눈에 비교하는 좌우 대조본 PDF 및 단독 번역본 무료 다운로드 지원.",
    canonical: "https://pdfpick.kr/translate-pdf",
    keywords: [
      "PDF 번역",
      "PDF 번역기 무료",
      "영어 논문 PDF 번역",
      "PDF 대조본 번역",
      "영문 계약서 PDF 번역",
      "일본어 PDF 번역",
      "서식 유지 PDF 번역",
    ],
  },
  "pdf-to-hwp": {
    title: "PDF 한글 변환 무료 - 공공기관·정부24·나라장터 공문서 HWP·HWPX 변환",
    description:
      "공공기관, 관공서 공고문, 학교 가정통신문 PDF를 아래아한글(HWP/HWPX) 파일로 즉시 변환하세요. 표 서식과 텍스트를 살려 한컴오피스에서 바로 편집 가능한 100% 무료 국산 PDF 한글 변환기.",
    canonical: "https://pdfpick.kr/pdf-to-hwp",
    keywords: [
      "PDF 한글 변환",
      "PDF HWP 변환",
      "PDF HWPX 변환",
      "PDF 한글파일 변환 무료",
      "알PDF 대체",
      "알PDF 없이 한글 변환",
      "무료 PDF 한글 변환 사이트",
      "공공기관 PDF 한글 변환",
      "정부24 PDF 한글 변환",
      "나라장터 공고문 한글 변환",
    ],
  },
  "hwp-to-pdf": {
    title: "한글(HWP·HWPX) PDF·워드·엑셀 변환 무료 - 한컴오피스 없이 1초 변환",
    description:
      "아래아한글(.hwpx, .hwp) 제안요청서·공고문·계약서를 PDF, MS 워드(.docx), 엑셀(.xlsx), 텍스트(.txt)로 무료 변환하세요. 표와 이미지, 가로/세로 구역을 유지하며 서버 전송 없이 100% 로컬 처리됩니다.",
    canonical: "https://pdfpick.kr/hwp-to-pdf",
    keywords: [
      "한글 PDF 변환",
      "HWP PDF 변환",
      "HWPX PDF 변환",
      "한글 워드 변환",
      "HWPX DOCX 변환",
      "한글 엑셀 표 추출",
      "한컴오피스 없이 한글 파일 열기",
      "무료 HWP 변환 사이트",
    ],
  },
  "pdf-to-word": {
    title: "PDF 워드 변환 무료 - 서식 깨짐 없는 PDF to Word (DOCX) 변환기",
    description:
      "PDF 문서를 편집 가능한 Microsoft Word(.docx) 파일로 1초 만에 변환하세요. 줄바꿈과 문단 서식을 보존하며 외부 서버 업로드 없이 브라우저에서 안전하게 변환됩니다.",
    canonical: "https://pdfpick.kr/pdf-to-word",
    keywords: [
      "PDF 워드 변환",
      "PDF Word 변환",
      "PDF to DOCX 무료",
      "PDF 워드 파일 변환",
      "PDF 문서 워드로 수정",
    ],
  },
  "word-to-pdf": {
    title: "워드 PDF 변환 무료 - 폰트 깨짐 없는 Word(DOCX) to PDF 변환",
    description:
      "MS Word(.docx) 문서를 레이아웃과 글꼴 깨짐 없이 깔끔한 A4 PDF로 즉시 변환하세요. 이력서, 보고서, 계약서 제출용 무료 Word to PDF 변환 도구.",
    canonical: "https://pdfpick.kr/word-to-pdf",
    keywords: [
      "워드 PDF 변환",
      "Word to PDF",
      "DOCX PDF 변환",
      "워드 파일 PDF 저장",
    ],
  },
  "pdf-to-excel": {
    title: "PDF 엑셀 변환 무료 - PDF 표·단가표·재무제표 데이터 Excel(XLSX) 추출",
    description:
      "복사하면 한 칸에 뭉치는 PDF 속 표와 숫자 데이터를 엑셀(XLSX) 행·열 셀로 정확하게 분리 추출하세요. 세금계산서, 견적서, 재무제표 정리에 최적화된 무료 PDF 엑셀 변환기.",
    canonical: "https://pdfpick.kr/pdf-to-excel",
    keywords: [
      "PDF 엑셀 변환",
      "PDF 표 엑셀 복사",
      "PDF 표 추출",
      "PDF to Excel 무료",
      "PDF XLSX 변환",
    ],
  },
  "excel-to-pdf": {
    title: "엑셀 PDF 변환 무료 - 시트 잘림 없는 Excel(XLSX) to PDF 변환",
    description:
      "Excel(.xlsx) 스프레드시트와 표를 페이지 잘림 없이 깔끔한 A4 PDF 문서로 변환하세요. 견적서·거래명세서 배포용 무료 엑셀 PDF 변환 도구.",
    canonical: "https://pdfpick.kr/excel-to-pdf",
    keywords: [
      "엑셀 PDF 변환",
      "Excel to PDF",
      "XLSX PDF 변환",
      "엑셀 시트 PDF 저장",
    ],
  },
  "pdf-to-powerpoint": {
    title: "PDF PPT 변환 무료 - 발표자료 PDF를 파워포인트(PPTX) 슬라이드로 복원",
    description:
      "원본이 없는 PDF 발표 자료나 강의 교안을 파워포인트(PPTX) 슬라이드로 1초 만에 변환하세요. 16:9 및 4:3 비율과 고해상도 그래픽을 그대로 유지합니다.",
    canonical: "https://pdfpick.kr/pdf-to-powerpoint",
    keywords: [
      "PDF PPT 변환",
      "PDF 파워포인트 변환",
      "PDF to PPTX 무료",
      "발표자료 PDF PPT 변환",
    ],
  },
  "powerpoint-to-pdf": {
    title: "PPT PDF 변환 무료 - 글꼴 깨짐 방지 파워포인트(PPTX) to PDF 변환",
    description:
      "PPT/PPTX 프레젠테이션 발표 슬라이드를 어느 PC나 태블릿에서도 폰트 깨짐 없이 열람할 수 있는 고화질 PDF로 변환하세요.",
    canonical: "https://pdfpick.kr/powerpoint-to-pdf",
    keywords: [
      "PPT PDF 변환",
      "파워포인트 PDF 변환",
      "PPTX to PDF",
      "발표자료 PDF 변환",
    ],
  },
  "image-to-pdf": {
    title: "JPG PDF 변환 무료 - 스마트폰 서류·영수증 사진(PNG/JPG) A4 PDF 하나로 묶기",
    description:
      "스마트폰으로 찍은 영수증, 계약서, 신분증 사본 이미지 여러 장을 순서대로 정렬해 깔끔한 단일 A4 PDF 파일로 만드세요. 연말정산·은행·관공서 증빙 서류 제출 필수 도구.",
    canonical: "https://pdfpick.kr/image-to-pdf",
    keywords: [
      "JPG PDF 변환",
      "사진 PDF 변환",
      "이미지 PDF 만들기",
      "PNG PDF 변환",
      "영수증 사진 PDF 묶기",
      "여러 장 사진 PDF 하나로",
    ],
  },
  "pdf-to-image": {
    title: "PDF JPG 변환 무료 - PDF 페이지를 고화질 이미지(JPG/PNG)로 추출 저장",
    description:
      "PDF 문서의 각 페이지를 선명한 300 DPI 고화질 JPG 또는 PNG 이미지 파일로 변환하세요. 낱장 저장 및 전체 페이지 ZIP 일괄 다운로드 지원.",
    canonical: "https://pdfpick.kr/pdf-to-image",
    keywords: [
      "PDF JPG 변환",
      "PDF 이미지 변환",
      "PDF PNG 변환",
      "PDF 사진으로 저장",
      "PDF 고화질 이미지 추출",
    ],
  },
  "rotate-pdf": {
    title: "PDF 회전 무료 - 거꾸로 뒤집힌 스캔 PDF 방향 바꾸기 및 영구 저장",
    description:
      "스캔 후 거꾸로 뒤집히거나 가로·세로 방향이 틀어진 PDF 페이지를 90도·180도로 회전하여 영구 저장하세요. 특정 페이지만 개별 회전하거나 전체 일괄 회전 지원.",
    canonical: "https://pdfpick.kr/rotate-pdf",
    keywords: [
      "PDF 회전",
      "PDF 방향 바꾸기",
      "PDF 회전 저장",
      "거꾸로 된 PDF 돌리기",
      "PDF 가로 세로 회전",
    ],
  },
  "ocr-pdf": {
    title: "스캔 PDF 글자 복사(OCR) 무료 - 이미지 PDF 한국어·영어 텍스트 추출",
    description:
      "마우스 드래그나 복사가 안 되는 스캔 문서·이미지 PDF 속 글자를 AI 광학 문자 인식(OCR)으로 정확하게 판독하여 복사 가능한 텍스트로 즉시 추출하세요.",
    canonical: "https://pdfpick.kr/ocr-pdf",
    keywords: [
      "PDF OCR",
      "스캔 PDF 글자 복사",
      "PDF 텍스트 추출",
      "이미지 PDF 글자 추출",
      "복사 안되는 PDF 텍스트 복사",
    ],
  },
  "add-page-numbers": {
    title: "PDF 쪽번호 매기기 무료 - 표지 제외 페이지 번호 일괄 삽입 도구",
    description:
      "포트폴리오, 학위 논문, 제안서 PDF 하단이나 상단에 깔끔한 페이지 번호(쪽번호)를 일괄 삽입하세요. 표지 제외, 시작 번호 지정, 여백 및 글자 크기 맞춤 설정 지원.",
    canonical: "https://pdfpick.kr/add-page-numbers",
    keywords: [
      "PDF 페이지 번호",
      "PDF 쪽번호 매기기",
      "PDF 페이지 번호 추가",
      "포트폴리오 쪽번호 삽입",
      "PDF 표지 제외 쪽번호",
    ],
  },
  "add-watermark": {
    title: "PDF 워터마크 추가 무료 - 대외비·로고·바둑판 투명 스탬프 삽입",
    description:
      "계약서, 도면, 제안서 무단 유출 방지를 위한 '대외비', 회사 로고·도장 워터마크를 중앙·바둑판 반복·모서리 배치로 전 페이지에 1초 만에 삽입하세요.",
    canonical: "https://pdfpick.kr/add-watermark",
    keywords: [
      "PDF 워터마크",
      "PDF 대외비 표시",
      "PDF 워터마크 추가 무료",
      "PDF 바둑판 워터마크",
      "PDF 로고 워터마크",
    ],
  },
  "organize-pdf": {
    title: "PDF 페이지 정리·삭제·순서 변경 무료 - 드래그로 낱장 편집",
    description:
      "PDF 페이지 썸네일을 마우스로 끌어 순서를 바꾸고, 불필요한 페이지만 골라 삭제·복제·회전하세요. 화질 손실 0%, 서버 업로드 없는 100% 브라우저 로컬 처리.",
    canonical: "https://pdfpick.kr/organize-pdf",
    keywords: [
      "PDF 페이지 삭제",
      "PDF 순서 변경",
      "PDF 페이지 정리",
      "PDF 특정 페이지 삭제 무료",
      "PDF 페이지 이동",
      "Organize PDF",
    ],
  },
  "protect-pdf": {
    title: "PDF 비밀번호 설정(잠금) 무료 - AES-256 암호화·인쇄·복사 방지",
    description:
      "계약서·급여명세서·신분증 사본 PDF에 군사급 AES-256 비밀번호를 설정하고 인쇄·복사·편집 권한을 제한하세요. 비밀번호와 문서가 서버로 전송되지 않아 100% 안전합니다.",
    canonical: "https://pdfpick.kr/protect-pdf",
    keywords: [
      "PDF 비밀번호 설정",
      "PDF 암호 걸기",
      "PDF 잠금 무료",
      "PDF 복사 방지",
      "PDF 인쇄 제한",
      "Protect PDF",
    ],
  },
  "unlock-pdf": {
    title: "PDF 비밀번호 해제(잠금 풀기) 무료 - 암호·인쇄·복사 제한 1초 제거",
    description:
      "은행·카드사 명세서 비밀번호나 인쇄·복사 제한이 걸린 PDF를 브라우저 로컬에서 1초 만에 해제하세요. 서버 전송 0%로 금융·개인정보 문서를 안전하게 처리합니다.",
    canonical: "https://pdfpick.kr/unlock-pdf",
    keywords: [
      "PDF 비밀번호 해제",
      "PDF 암호 풀기",
      "PDF 잠금 해제 무료",
      "PDF 인쇄 제한 해제",
      "카드 명세서 PDF 비밀번호 제거",
      "Unlock PDF",
    ],
  },
  "compare-pdf": {
    title: "PDF 비교 무료 - 계약서·제안서 수정본 변경점 자동 찾기 (시각·텍스트 Diff)",
    description:
      "두 개의 PDF 문서를 나란히 또는 겹쳐서 비교하고 수정·추가·삭제된 부분을 빨간색 하이라이트와 텍스트 Diff로 1초 만에 찾아보세요. 서버 전송 0% 보안 비교.",
    canonical: "https://pdfpick.kr/compare-pdf",
    keywords: [
      "PDF 비교",
      "PDF 두 파일 비교",
      "계약서 PDF 수정 비교",
      "PDF 다른점 찾기 무료",
      "Compare PDF",
    ],
  },
  "crop-pdf": {
    title: "PDF 자르기·여백 제거 무료 - 스캔 테두리·필요한 영역만 무손실 크롭",
    description:
      "스캔한 PDF의 검은 테두리나 불필요한 상하좌우 여백을 실시간 미리보기로 깔끔하게 잘라내세요. 화질 저하 0% 무손실 벡터 CropBox 적용.",
    canonical: "https://pdfpick.kr/crop-pdf",
    keywords: [
      "PDF 자르기",
      "PDF 여백 제거",
      "PDF 크롭 무료",
      "스캔 PDF 테두리 제거",
      "Crop PDF",
    ],
  },
  "extract-images": {
    title: "PDF 이미지·사진 추출 무료 - PDF 본문 속 원본 그림 ZIP 일괄 저장",
    description:
      "PDF 문서 안에 들어 있는 고화질 사진·제품 이미지·도표 원본만 화질 저하 없이 자동으로 스캔하여 개별 PNG 또는 ZIP 압축 파일로 즉시 추출하세요.",
    canonical: "https://pdfpick.kr/extract-images",
    keywords: [
      "PDF 이미지 추출",
      "PDF 사진 추출",
      "PDF 그림 저장",
      "PDF 내장 사진 꺼내기",
      "Extract PDF Images",
    ],
  },
  "compress-image": {
    title: "이미지 용량 줄이기·WebP/JPG 변환 무료 - 사진 여러 장 일괄 압축",
    description:
      "JPG, PNG, WebP 사진 파일 용량을 화질 저하 없이 최대 80% 일괄 압축하고, 초경량 WebP·JPG 포맷 변환 및 해상도 리사이즈를 서버 업로드 없이 1초 만에 처리하세요.",
    canonical: "https://pdfpick.kr/compress-image",
    keywords: [
      "이미지 용량 줄이기",
      "사진 용량 줄이기 무료",
      "PNG JPG 변환",
      "WebP 변환기 무료",
      "이미지 일괄 압축",
    ],
  },
  "sign-pdf": {
    title: "PDF 전자서명·도장 찍기 무료 - 흰 배경 자동 투명화 법인도장·손글씨 서명",
    description:
      "계약서·동의서 PDF에 마우스 손글씨 서명이나 흰 종이에 찍은 회사 도장(직인)을 배경 자동 투명화하여 1초 만에 날인하세요. 100% 브라우저 로컬 보안 처리.",
    canonical: "https://pdfpick.kr/sign-pdf",
    keywords: [
      "PDF 전자서명 무료",
      "PDF 서명 넣기",
      "PDF 도장 찍기",
      "투명 도장 만들기 PDF",
      "계약서 도장 찍기 무료",
      "Sign PDF",
    ],
  },
  "pdf-metadata": {
    title: "PDF 메타데이터 삭제·편집 무료 - 블라인드 제출용 작성자·개인정보 흔적 제거",
    description:
      "PDF 파일에 숨겨진 작성자(PC 이름)·프로그램·제작기 이력을 원클릭으로 완전 삭제(블라인드 평가·익명 논문 제출용)하거나 제목·키워드 속성을 자유롭게 수정하세요.",
    canonical: "https://pdfpick.kr/pdf-metadata",
    keywords: [
      "PDF 메타데이터 삭제",
      "PDF 작성자 삭제",
      "블라인드 제안서 PDF 정보 지우기",
      "PDF 속성 편집 무료",
      "Edit PDF Metadata",
    ],
  },
  "flatten-pdf": {
    title: "PDF 평탄화(Flatten) 무료 - 주민번호 가리기·서명·입력 양식 수정 불가 고정",
    description:
      "PDF 양식(AcroForm), 전자서명, 도장, 개인정보 가리기(화이트아웃) 레이어를 수정하거나 지울 수 없도록 1초 만에 영구 평탄화 고정하세요.",
    canonical: "https://pdfpick.kr/flatten-pdf",
    keywords: [
      "PDF 평탄화",
      "Flatten PDF 무료",
      "PDF 양식 고정",
      "PDF 수정 불가 변환",
      "PDF 레이어 합치기",
    ],
  },
  "html-to-pdf": {
    title: "HTML PDF 변환 무료 - 웹페이지·전자영수증·HTML 코드 A4 PDF 저장",
    description:
      "HTML 소스 코드와 CSS 스타일을 그대로 반영하여 인쇄 규격 A4 PDF 문서로 깔끔하게 렌더링하세요. 전자영수증, 뉴스레터, 웹 보고서 저장 도구.",
    canonical: "https://pdfpick.kr/html-to-pdf",
    keywords: [
      "HTML PDF 변환",
      "웹페이지 PDF 저장",
      "HTML to PDF 무료",
      "전자영수증 PDF 변환",
    ],
  },
  "pdf-to-pdfa": {
    title: "PDF/A 변환 무료 - 국회도서관 논문·법원·공공기관 장기보관 표준(ISO 19005) 변환",
    description:
      "학위논문 제출, 법원 전자소송, 공공기관 영구 보존을 위한 국제 표준 규격(ISO 19005) PDF/A 파일로 1초 만에 변환하여 폰트와 메타데이터를 완벽 보존하세요.",
    canonical: "https://pdfpick.kr/pdf-to-pdfa",
    keywords: [
      "PDF/A 변환",
      "PDF PDF/A 변환",
      "학위논문 PDF/A 변환",
      "공공기관 장기보관 PDF",
      "ISO 19005 PDF 변환",
    ],
  },
  "compress-video": {
    title: "동영상 용량 줄이기 무료 - 카카오톡·이메일 첨부용 고화질 MP4/MOV 압축",
    description:
      "화질 저하를 최소화하면서 대용량 MP4·아이폰 MOV 동영상 용량을 최대 80% 압축하세요. 카카오톡 300MB 제한 및 이메일 25MB 첨부 한계 해결. 서버 업로드 없는 100% 로컬 압축.",
    canonical: "https://pdfpick.kr/compress-video",
    keywords: [
      "동영상 압축",
      "동영상 용량 줄이기",
      "MP4 용량 줄이기",
      "카카오톡 동영상 용량 제한",
      "아이폰 MOV MP4 압축",
    ],
  },
  "video-to-gif": {
    title: "동영상 GIF 변환 무료 - 워터마크 없는 고화질 움짤 만들기 (MP4 to GIF)",
    description:
      "MP4, MOV, WebM 동영상에서 원하는 구간만 잘라 로고 워터마크 없는 선명한 GIF 움짤로 1초 만에 변환하세요. 네이버 블로그·노션·상세페이지 최적화.",
    canonical: "https://pdfpick.kr/video-to-gif",
    keywords: [
      "동영상 GIF 변환",
      "움짤 만들기 무료",
      "MP4 GIF 변환",
      "블로그 고화질 움짤 제작",
    ],
  },
  "privacy-policy": {
    title: "개인정보처리방침",
    description:
      "pdfpick(피디에프픽)의 개인정보처리방침 안내입니다. pdfpick은 100% 클라이언트 사이드 기술을 통해 사용자의 어떠한 문서도 원격 서버에 전송하거나 저장하지 않습니다.",
    canonical: "https://pdfpick.kr/privacy-policy",
    keywords: ["pdfpick 개인정보처리방침", "로컬 PDF 보안 정책"],
  },
  "terms": {
    title: "서비스 이용약관",
    description: "pdfpick(피디에프픽) 무료 온라인 PDF 유틸리티 서비스 이용약관 안내입니다.",
    canonical: "https://pdfpick.kr/terms",
    keywords: ["pdfpick 이용약관"],
  },
  "contact": {
    title: "고객지원 및 문의하기",
    description: "pdfpick(피디에프픽) 관련 기능 제안, 오류 제보, 비즈니스 제휴 문의 안내입니다.",
    canonical: "https://pdfpick.kr/contact",
    keywords: ["pdfpick 고객지원", "문의하기"],
  },
  "desktop": {
    title: "PDFPick Desktop (Windows 오프라인 보안 영구판) - 어도비 아크로뱃 대체 ₩39,000",
    description:
      "인터넷 없이 망분리·보안 PC에서 100% 오프라인 작동하는 Windows PDF 합치기·압축·편집·투명 도장·HWP 변환 프로그램! 매달 구독료 없이 ₩39,000 1회 결제 평생 소장. 법인카드·전자세금계산서 발급.",
    canonical: "https://pdfpick.kr/desktop",
    keywords: [
      "오프라인 PDF 편집기",
      "인터넷 없이 PDF 합치기",
      "어도비 아크로뱃 대체",
      "알PDF 대체 프로그램",
      "망분리 PDF 프로그램",
      "사내 보안 PDF 편집기",
      "PDF 영구 라이선스",
      "Windows PDF 합치기 프로그램",
    ],
  },
  "enterprise": {
    title: "기업·공공기관 사내 구축형 PDF 포털 & HWP/HWPX 변환 API 도입 안내",
    description:
      "외부 인터넷 유출 0% Docker 사내 구축형 PDF·HWP 솔루션, 팀 오프라인 라이선스, 리눅스/AI RAG용 HWP·HWPX 변환 API 및 문서 자동화 구축. 공식 견적서 및 전자세금계산서 발급 지원.",
    canonical: "https://pdfpick.kr/enterprise",
    keywords: [
      "사내 구축형 PDF",
      "온프레미스 PDF 솔루션",
      "HWP PDF 변환 API",
      "HWPX 파싱 API",
      "기업용 PDF 라이선스",
      "망분리 PDF 솔루션",
      "개인정보 마스킹 자동화",
    ],
  },
};

export function constructToolMetadata(toolKey: string): Metadata {
  const data = TOOLS_SEO_MAP[toolKey];
  if (!data) return {};

  const ogImageUrl = `https://pdfpick.kr/api/og?title=${encodeURIComponent(data.title.trim())}&subtitle=${encodeURIComponent(data.description)}&badge=${encodeURIComponent("무료 PDF 웹 도구")}`;

  return {
    title: data.title.trim(),
    description: data.description,
    keywords: data.keywords,
    alternates: {
      canonical: data.canonical,
      languages: {
        "ko-KR": data.canonical,
        "x-default": data.canonical,
      },
    },
    openGraph: {
      title: `${data.title.trim()} | pdfpick`,
      description: data.description,
      url: data.canonical,
      siteName: "피디에프픽 (pdfpick)",
      locale: "ko_KR",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: data.title.trim(),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${data.title.trim()} | pdfpick`,
      description: data.description,
      images: [ogImageUrl],
    },
  };
}

export function constructToolSchemas(toolKey: string) {
  const data = TOOLS_SEO_MAP[toolKey];
  if (!data) return [];

  const cleanTitle = data.title.trim();

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "pdfpick 홈",
        item: "https://pdfpick.kr",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: cleanTitle,
        item: data.canonical,
      },
    ],
  };

  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${cleanTitle} - pdfpick`,
    url: data.canonical,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Windows, macOS, Android, iOS, Web Browser",
    description: data.description,
    inLanguage: "ko-KR",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "KRW",
      availability: "https://schema.org/InStock",
    },
  };

  const isPolicyPage = toolKey === "privacy-policy" || toolKey === "terms" || toolKey === "contact";
  if (isPolicyPage) {
    return [breadcrumbSchema];
  }

  return [breadcrumbSchema, softwareAppSchema];
}
