export type TemplateCategory = "노무·인사" | "금융·법률" | "부동산·임대" | "사업·거래" | "관공서·동의서";

export interface TemplateField {
  key: string;
  label: string;
  placeholder: string;
  defaultValue: string;
  type?: "text" | "date" | "number" | "textarea";
}

export interface DocumentTemplate {
  slug: string;
  name: string;
  shortTitle: string;
  category: TemplateCategory;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  subtitle: string;
  fields: TemplateField[];
  clauses: string[];
  signerLeftLabel: string;
  signerRightLabel: string;
  usageGuide: string[];
  faqList: { question: string; answer: string }[];
}

const TODAY_ISO = "2027-01-02";

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    slug: "standard-employment-contract",
    name: "표준근로계약서",
    shortTitle: "표준근로계약서 무료 작성·PDF 저장",
    category: "노무·인사",
    seoTitle: "표준근로계약서 양식 무료 작성·도장 찍기·PDF 저장 (2027 고용노동부 기준)",
    seoDescription:
      "2027년 최저임금 및 고용노동부 기준을 반영한 표준근로계약서를 프로그램 설치 없이 브라우저에서 즉시 작성하고 투명 도장 날인 후 A4 PDF로 무료 저장하세요. 서버 전송 0%.",
    keywords: ["표준근로계약서 양식", "근로계약서 무료 다운로드", "근로계약서 PDF 작성", "알바 근로계약서", "2027 표준근로계약서"],
    subtitle: "근로기준법 제17조에 따른 표준 근로조건 명시서",
    fields: [
      { key: "employer", label: "사업주(회사명)", placeholder: "예: (주)피디에프픽", defaultValue: "(주)한국비즈니스" },
      { key: "employerRep", label: "대표자 성명", placeholder: "예: 김대표", defaultValue: "김대표" },
      { key: "employee", label: "근로자 성명", placeholder: "예: 홍길동", defaultValue: "홍길동" },
      { key: "period", label: "근로계약기간", placeholder: "예: 2027.01.02 ~ 기간의 정함이 없음", defaultValue: "2027.01.02 ~ 기간의 정함이 없음" },
      { key: "workplace", label: "근무장소 및 업무내용", placeholder: "예: 본사 사무실 / 기획·행정 업무", defaultValue: "본사 사무실 / 경영지원 및 기획 업무" },
      { key: "workHours", label: "소정근로시간 및 휴게", placeholder: "예: 09:00~18:00 (휴게 12:00~13:00)", defaultValue: "09:00 ~ 18:00 (휴게시간 12:00 ~ 13:00, 주 5일)" },
      { key: "wage", label: "임금(월급/시급) 및 지급일", placeholder: "예: 월 3,000,000원 (매월 25일 계좌이체)", defaultValue: "월 3,000,000원 (매월 25일 근로자 명의 예금계좌 지급)" },
      { key: "insurance", label: "4대보험 적용 여부", placeholder: "예: 국민연금·건강보험·고용보험·산재보험 전부 적용", defaultValue: "국민연금, 건강보험, 고용보험, 산재보험 전원 가입" },
    ],
    clauses: [
      "제1조(목적) 사업주와 근로자는 신의성실의 원칙에 따라 위 근로조건을 상호 준수하기로 합의한다.",
      "제2조(연차유급휴가) 연차유급휴가는 근로기준법에서 정하는 바에 따라 부여한다.",
      "제3조(근로계약서 교부) 사업주는 근로계약을 체결함과 동시에 본 계약서를 사본하여 근로자에게 교부한다.",
      "제4조(기타) 이 계약에 정함이 없는 사항은 근로기준법 및 관계 법령에 의한다.",
    ],
    signerLeftLabel: "사업주(갑) : {employer} 대표 {employerRep} (인)",
    signerRightLabel: "근로자(을) : {employee} (서명 또는 인)",
    usageGuide: [
      "근로기준법 제17조에 따라 임금·소정근로시간·휴일·연차유급휴가를 반드시 서면(또는 전자문서)으로 교부해야 과태료(최대 500만 원)를 예방할 수 있습니다.",
      "작성 완료 후 법인도장 이미지를 첨부하면 배경이 자동 투명화되어 계약서에 바로 날인됩니다.",
    ],
    faqList: [
      { question: "온라인으로 작성한 PDF 근로계약서도 법적 효력이 있나요?", answer: "네, 당사자 간 합의와 서명·날인이 완료되고 양측이 사본을 교부받으면 전자문서 및 PDF 형태도 근로기준법상 서면 교부 의무를 충족합니다." },
      { question: "작성한 연봉·인적사항이 서버에 저장되나요?", answer: "전혀 저장되지 않습니다. 모든 문서 렌더링과 PDF 생성은 사용자의 브라우저 메모리(로컬)에서만 처리됩니다." },
    ],
  },
  {
    slug: "iou-loan-agreement",
    name: "차용증 (금전소비대차계약서)",
    shortTitle: "차용증 양식 무료 작성·PDF 저장",
    category: "금융·법률",
    seoTitle: "차용증 양식 무료 작성·PDF 다운로드 - 법적 효력 필수항목 완벽 반영",
    seoDescription:
      "가족·지인 간 금전 거래 시 필수인 차용증(금전소비대차계약서)을 이자율·변제기일·연체이자 조항까지 포함해 1분 만에 작성하고 PDF로 무료 저장하세요.",
    keywords: ["차용증 양식", "차용증 무료 다운로드", "금전소비대차계약서", "가족간 차용증 양식", "차용증 작성법 PDF"],
    subtitle: "금전소비대차(차용) 약정서",
    fields: [
      { key: "lender", label: "채권자(빌려주는 사람)", placeholder: "성명 / 생년월일", defaultValue: "김채권 (1985-03-15)" },
      { key: "lenderAddr", label: "채권자 주소·연락처", placeholder: "주소 및 휴대폰 번호", defaultValue: "서울특별시 강남구 테헤란로 123 / 010-1111-2222" },
      { key: "borrower", label: "채무자(빌리는 사람)", placeholder: "성명 / 생년월일", defaultValue: "이채무 (1988-07-20)" },
      { key: "borrowerAddr", label: "채무자 주소·연락처", placeholder: "주소 및 휴대폰 번호", defaultValue: "경기도 성남시 분당구 판교로 45 / 010-3333-4444" },
      { key: "principal", label: "차용 원금", placeholder: "예: 금 일천만원정 (₩10,000,000)", defaultValue: "금 일천만원정 (₩10,000,000)" },
      { key: "interest", label: "이자율 및 지급일", placeholder: "예: 연 4.6% (매월 10일 이체)", defaultValue: "연 4.6% (매월 10일 채권자 계좌로 지급)" },
      { key: "dueDate", label: "원금 변제기일", placeholder: "예: 2028년 1월 2일", defaultValue: "2028년 1월 2일 일시 상환" },
      { key: "bankAccount", label: "상환 입금 계좌", placeholder: "은행명 / 계좌번호 / 예금주", defaultValue: "국민은행 123-456-789012 (예금주: 김채권)" },
    ],
    clauses: [
      "제1조(차용 확인) 채무자는 위 원금을 채권자로부터 정히 차용(수령)하였음을 확인하고, 약정된 변제기일에 어김없이 상환한다.",
      "제2조(기한이익 상실) 채무자가 이자 지급을 2회 이상 지체할 경우 기한의 이익을 상실하며 채권자는 즉시 원리금 전액의 변제를 청구할 수 있다.",
      "제3조(지연손해금) 변제기일을 도과할 경우 법정이율(또는 약정 지연손해금률, 최고 연 20% 이내)에 따른 지연손해금을 가산하여 지급한다.",
      "제4조(관할법원) 본 계약과 관련한 분쟁은 채권자 주소지 관할 법원을 제1심 관할법원으로 한다.",
    ],
    signerLeftLabel: "채권자 : {lender} (인)",
    signerRightLabel: "채무자 : {borrower} (인)",
    usageGuide: [
      "가족 간 자금 거래 시 증여세 추정을 피하려면 시중 적정이자율(법정 4.6% 기준, 연간 이자 차액 1,000만 원 미만 규정 확인)과 계좌이체 내역을 함께 남기는 것이 안전합니다.",
      "작성된 PDF에 양측 서명 후 카카오톡/이메일로 공유하거나 우체국 내용증명·확정일자를 받아두면 증거력이 더욱 높아집니다.",
    ],
    faqList: [
      { question: "차용증에 공증을 안 받아도 법적 효력이 있나요?", answer: "네, 공증 없이도 차용증 원본과 계좌이체 내역이 있으면 민사소송에서 강력한 증거 효력이 있습니다. 다만 강제집행력을 즉시 얻으려면 공증사무소 공정증서가 필요합니다." },
    ],
  },
  {
    slug: "power-of-attorney",
    name: "위임장",
    shortTitle: "위임장 양식 무료 작성·PDF 저장",
    category: "관공서·동의서",
    seoTitle: "위임장 양식 무료 작성·PDF 다운로드 (관공서·은행·부동산·민원 대리인용)",
    seoDescription:
      "주민센터, 은행, 법원, 부동산 거래에서 대리인이 서류를 발급하거나 업무를 대신 처리할 때 제출하는 표준 위임장을 30초 만에 작성해 PDF로 저장하세요.",
    keywords: ["위임장 양식", "위임장 무료 다운로드", "관공서 위임장", "대리인 위임장 PDF", "은행 위임장 양식"],
    subtitle: "민원·금융·계약 업무 대리 위임장",
    fields: [
      { key: "delegator", label: "위임인(본인) 성명", placeholder: "성명 / 생년월일", defaultValue: "홍길동 (1980-01-01)" },
      { key: "delegatorAddr", label: "위임인 주소·연락처", placeholder: "주민등록상 주소 및 전화번호", defaultValue: "서울특별시 송파구 올림픽로 300 / 010-1234-5678" },
      { key: "agent", label: "수임인(대리인) 성명", placeholder: "성명 / 생년월일 / 관계", defaultValue: "홍영희 (1983-05-12 / 배우자)" },
      { key: "agentAddr", label: "수임인 주소·연락처", placeholder: "대리인 주소 및 전화번호", defaultValue: "서울특별시 송파구 올림픽로 300 / 010-8765-4321" },
      { key: "scope", label: "위임 사항(업무 내용)", placeholder: "예: 부동산 임대차 계약 체결 및 등기부·확정일자 발급 일체", defaultValue: "관공서 제증명 발급 및 관련 서류 제출·수령 권한 일체" },
      { key: "validPeriod", label: "위임 유효기간", placeholder: "예: 작성일로부터 30일간", defaultValue: "작성일로부터 30일간" },
    ],
    clauses: [
      "위 위임인은 위 수임인(대리인)에게 기재된 위임 사항에 관한 일체의 권한을 위임하며, 대리인의 행위로 발생하는 모든 법적 책임을 본인이 부담함을 확인합니다.",
      "※ 첨부 서류: 위임인 신분증 사본(또는 인감증명서), 대리인 신분증 지참 필수.",
    ],
    signerLeftLabel: "수임인(대리인) : {agent} (서명)",
    signerRightLabel: "위임인(본인) : {delegator} (인)",
    usageGuide: [
      "관공서·은행 방문 시 위임장 원본과 함께 위임인의 신분증 사본(또는 본인서명사실확인서/인감증명서)을 지참해야 합니다.",
      "신분증 사본 PDF의 주민등록번호 뒷자리를 가려야 한다면 pdfpick [PDF 편집기](/edit-pdf)를 함께 이용해 보세요.",
    ],
    faqList: [
      { question: "위임장에 도장 대신 자필 서명도 인정되나요?", answer: "일반 민원은 자필 서명으로 가능하지만, 부동산 등기·은행 고액 거래는 인감도장 날인 및 인감증명서(또는 본인서명사실확인서)가 요구될 수 있습니다." },
    ],
  },
  {
    slug: "certificate-of-employment",
    name: "재직증명서",
    shortTitle: "재직증명서 양식 무료 작성·PDF 저장",
    category: "노무·인사",
    seoTitle: "재직증명서 양식 무료 작성·직인 도장 찍기·PDF 저장 (은행·대출·관공서용)",
    seoDescription:
      "은행 전세·신용대출, 비자 발급, 어린이집 제출용 표준 재직증명서를 무료로 작성하고 투명 회사 직인 도장을 찍어 즉시 A4 PDF로 저장하세요.",
    keywords: ["재직증명서 양식", "재직증명서 무료 다운로드", "재직증명서 PDF 만들기", "은행 대출 재직증명서"],
    subtitle: "Certificate of Employment",
    fields: [
      { key: "name", label: "성명", placeholder: "홍길동", defaultValue: "홍길동" },
      { key: "birth", label: "생년월일", placeholder: "1990-05-01", defaultValue: "1990-05-01" },
      { key: "dept", label: "소속 부서 / 직위", placeholder: "개발팀 / 과장", defaultValue: "서비스개발팀 / 과장" },
      { key: "joinDate", label: "입사일 및 재직기간", placeholder: "2023.03.02 ~ 현재 재직 중", defaultValue: "2023.03.02 ~ 현재 재직 중" },
      { key: "address", label: "주소", placeholder: "현 거주지 주소", defaultValue: "서울특별시 마포구 월드컵북로 100" },
      { key: "purpose", label: "제출처 / 용도", placeholder: "예: 은행 대출 심사 제출용", defaultValue: "금융기관(은행) 제출용" },
      { key: "company", label: "회사명 / 사업자등록번호", placeholder: "(주)회사명 / 123-81-00000", defaultValue: "(주)한국비즈니스 / 123-81-00000" },
      { key: "ceo", label: "대표자명 / 회사 주소", placeholder: "대표 김대표 / 서울시 강남구...", defaultValue: "대표 김대표 / 서울특별시 강남구 테헤란로 100" },
    ],
    clauses: [
      "위 사람은 당사에 상기와 같이 현재 정상적으로 재직하고 있음을 증명합니다.",
    ],
    signerLeftLabel: "발급 확인 : {company}",
    signerRightLabel: "대표이사 {ceo} (직인)",
    usageGuide: [
      "은행 대출 심사 제출 시 보통 발급일로부터 1개월 이내 서류와 회사 직인(법인인감 또는 사용인감) 날인을 요구합니다.",
      "흰 종이에 찍은 회사 직인 사진을 아래 도장 칸에 올리면 배경이 자동 투명화되어 깔끔하게 들어갑니다.",
    ],
    faqList: [
      { question: "법인 직인이 없으면 개인사업자 도장도 가능한가요?", answer: "네, 개인사업자 소속 근로자는 사업자등록증상 대표자 성명과 사업자 도장을 날인하시면 됩니다." },
    ],
  },
  {
    slug: "certificate-of-career",
    name: "경력증명서",
    shortTitle: "경력증명서 양식 무료 작성·PDF 저장",
    category: "노무·인사",
    seoTitle: "경력증명서 양식 무료 작성·PDF 저장 (이직·공기업·자격증 제출용)",
    seoDescription:
      "이직, 공기업 경력직 채용, 국가기술자격 응시 제출용 경력증명서를 담당업무·근무기간 항목까지 깔끔하게 작성해 A4 PDF로 무료 저장하세요.",
    keywords: ["경력증명서 양식", "경력증명서 무료 다운로드", "경력증명서 PDF 작성", "이직 경력증명서"],
    subtitle: "Certificate of Career",
    fields: [
      { key: "name", label: "성명", placeholder: "홍길동", defaultValue: "홍길동" },
      { key: "birth", label: "생년월일", placeholder: "1990-05-01", defaultValue: "1990-05-01" },
      { key: "period", label: "근무기간", placeholder: "2022.01.03 ~ 2026.12.31 (5년 0개월)", defaultValue: "2022.01.03 ~ 2026.12.31 (5년 0개월)" },
      { key: "deptRole", label: "최종 부서 / 직위", placeholder: "마케팅팀 / 대리", defaultValue: "마케팅기획팀 / 대리" },
      { key: "duties", label: "주요 담당업무", placeholder: "구체적인 수행 직무 기재", defaultValue: "퍼포먼스 마케팅 캠페인 운영, 데이터 분석, 브랜드 제휴 기획" },
      { key: "purpose", label: "제출처 / 용도", placeholder: "채용기관 제출용", defaultValue: "채용기관 및 경력 증빙 제출용" },
      { key: "company", label: "발급 회사명 / 사업자번호", placeholder: "(주)회사명 / 123-81-00000", defaultValue: "(주)한국비즈니스 / 123-81-00000" },
      { key: "ceo", label: "대표자명", placeholder: "김대표", defaultValue: "김대표" },
    ],
    clauses: [
      "위 사람은 상기 기간 동안 당사에 근무하며 기재된 업무를 성실히 수행하였음을 증명합니다.",
    ],
    signerLeftLabel: "발급기관 : {company}",
    signerRightLabel: "대표이사 {ceo} (직인)",
    usageGuide: [
      "근로기준법 제39조에 따라 퇴직 후 3년 이내에는 사업주에게 경력증명서 발급을 청구할 수 있으며, 원치 않는 퇴직 사유는 제외를 요청할 수 있습니다.",
    ],
    faqList: [
      { question: "퇴사한 회사가 폐업한 경우 경력 증빙은 어떻게 하나요?", answer: "국민연금 가입자 가입증명서나 건강보험 자격득실확인서 PDF로 근무 기간을 대체 증빙할 수 있습니다." },
    ],
  },
  {
    slug: "resignation-letter",
    name: "사직서",
    shortTitle: "사직서 양식 무료 작성·PDF 저장",
    category: "노무·인사",
    seoTitle: "사직서 양식 무료 작성·PDF 저장 (권고사직·자진퇴사 깔끔한 표준 서식)",
    seoDescription:
      "회사 제출용 표준 사직서를 입사일, 퇴사 예정일, 사직 사유, 비밀유지 서약까지 포함해 30초 만에 깔끔한 A4 PDF로 무료 작성·저장하세요.",
    keywords: ["사직서 양식", "사직서 무료 다운로드", "사직서 PDF 작성", "권고사직 사직서", "퇴사 사직서 양식"],
    subtitle: "Letter of Resignation",
    fields: [
      { key: "dept", label: "소속 부서 / 직위", placeholder: "영업팀 / 대리", defaultValue: "영업기획팀 / 대리" },
      { key: "name", label: "성명", placeholder: "홍길동", defaultValue: "홍길동" },
      { key: "joinDate", label: "입사일자", placeholder: "2024-03-04", defaultValue: "2024-03-04" },
      { key: "leaveDate", label: "퇴사 예정일(최종 근무일)", placeholder: "2027-01-31", defaultValue: "2027-01-31" },
      { key: "reason", label: "사직 사유", placeholder: "예: 일신상의 사유 (또는 경영상 권고사직)", defaultValue: "일신상의 사유" },
      { key: "contact", label: "퇴사 후 연락처 / 이메일", placeholder: "010-0000-0000 / email@example.com", defaultValue: "010-1234-5678 / hong@example.com" },
      { key: "company", label: "수신 (회사명 및 대표이사)", placeholder: "(주)한국비즈니스 대표이사 귀하", defaultValue: "(주)한국비즈니스 대표이사 귀하" },
    ],
    clauses: [
      "상기 본인은 위와 같은 사유로 사직하고자 하오니 허락하여 주시기 바랍니다.",
      "퇴직 시까지 담당 업무 인수인계를 성실히 완료하며, 재직 중 취득한 회사의 영업비밀 및 고객 정보를 외부에 유출하지 않을 것을 서약합니다.",
    ],
    signerLeftLabel: "수신 : {company}",
    signerRightLabel: "사직인 : {name} (서명 또는 인)",
    usageGuide: [
      "실업급여 수급 대상인 '권고사직' 또는 '임금체불·통근곤란 등 정당한 사유'인 경우, '일신상의 사유'라고 적지 말고 실제 사유를 정확히 기재해야 불이익이 없습니다.",
    ],
    faqList: [
      { question: "사직서는 퇴사 며칠 전에 제출해야 하나요?", answer: "법적 강제 일수는 없으나 보통 취업규칙상 1개월(30일) 전 제출이 권장됩니다." },
    ],
  },
  {
    slug: "certified-mail-notice",
    name: "내용증명서",
    shortTitle: "내용증명서 양식 무료 작성·PDF 저장",
    category: "금융·법률",
    seoTitle: "내용증명서 양식 무료 작성·PDF 저장 (전세보증금 반환·채무이행·계약해지)",
    seoDescription:
      "전세 보증금 반환 독촉, 미수금 청구, 임대차 계약 해지 통보용 우체국 내용증명서를 표준 A4 규격으로 즉시 작성하고 PDF로 저장하세요.",
    keywords: ["내용증명 양식", "전세보증금 내용증명", "내용증명서 작성법", "우체국 내용증명 PDF", "계약해지 내용증명"],
    subtitle: "우체국 발송용 표준 내용증명서",
    fields: [
      { key: "sender", label: "발신인(보내는 사람)", placeholder: "성명 / 주소 / 연락처", defaultValue: "홍길동 / 서울특별시 관악구 남부순환로 100 / 010-1111-2222" },
      { key: "receiver", label: "수신인(받는 사람)", placeholder: "성명 / 주소 / 연락처", defaultValue: "김임대 / 서울특별시 서초구 반포대로 200" },
      { key: "subject", label: "통지 제목", placeholder: "예: 임대차 계약 만료 해지 및 전세보증금 반환 요청의 건", defaultValue: "임대차 계약 해지 통보 및 보증금 반환 촉구의 건" },
      { key: "facts", label: "계약 및 사실관계", placeholder: "계약일, 목적물, 금액 등 핵심 사실", defaultValue: "1. 발신인은 2025년 3월 1일 수신인 소유의 주택에 대하여 보증금 2억 원, 계약기간 2년으로 임대차계약을 체결하였습니다." },
      { key: "demand", label: "요구사항 및 기한", placeholder: "구체적 이행 요청과 최종 기한", defaultValue: "2. 계약 만료일인 2027년 2월 28일까지 보증금 전액을 발신인 계좌로 반환해 주시기 바라며, 기한 내 미반환 시 임차권등기명령 및 법적 조치를 진행할 예정임을 통지합니다." },
    ],
    clauses: [
      "■ 통지 내용 확인",
      "위 기재 사항은 사실과 다름이 없으며, 원만한 해결을 위해 지정 기한 내 회신 및 이행을 요청드립니다.",
      "※ 우체국 창구 접수 시 동일 원본 3부 출력 지참 (인터넷우체국 전자내용증명 업로드 시 본 PDF 파일 활용).",
    ],
    signerLeftLabel: "수신인 : {receiver}",
    signerRightLabel: "발신인 : {sender} (인)",
    usageGuide: [
      "우체국에 방문 접수할 때는 본 PDF를 3부 출력(발신인 보관 1부, 우체국 보관 1부, 수신인 발송 1부)해 가시면 됩니다.",
      "전세 계약 만료 2개월~6개월 전 사이에 도달해야 묵시적 갱신을 정확히 차단할 수 있습니다.",
    ],
    faqList: [
      { question: "내용증명 자체로 강제집행이 되나요?", answer: "아니요, 강제집행력은 없지만 '언제 어떤 의사표시를 통지했다'는 공적 증거가 되어 추후 소송·임차권등기명령 시 결정적 증거가 됩니다." },
    ],
  },
  {
    slug: "freelance-service-contract",
    name: "프리랜서 용역·업무위탁계약서",
    shortTitle: "프리랜서 용역계약서 무료 작성·PDF 저장",
    category: "사업·거래",
    seoTitle: "프리랜서 용역계약서·업무위탁계약서 양식 무료 작성·PDF 저장 (디자인·개발·마케팅)",
    seoDescription:
      "프리랜서 디자인·개발·영상·마케팅 외주 시 필수인 용역계약서(업무위탁계약서)를 대금 지급 조건·수정 횟수·저작권 조항까지 포함해 PDF로 무료 작성하세요.",
    keywords: ["프리랜서 계약서 양식", "용역계약서 양식", "업무위탁계약서 무료", "외주 계약서 PDF", "3.3% 프리랜서 계약서"],
    subtitle: "Independent Contractor / Service Agreement",
    fields: [
      { key: "client", label: "위탁자(갑 / 발주사)", placeholder: "회사명 / 대표자 / 사업자번호", defaultValue: "(주)클라이언트 / 대표 김발주 (111-81-22222)" },
      { key: "contractor", label: "수탁자(을 / 프리랜서)", placeholder: "성명 / 생년월일 / 연락처", defaultValue: "홍길동 / 1992-08-10 / 010-1234-5678" },
      { key: "project", label: "위탁 업무 범위 및 산출물", placeholder: "예: 브랜드 웹사이트 UI 디자인 및 퍼블리싱", defaultValue: "기업 홈페이지 리뉴얼 UI/UX 디자인 및 최종 원본 파일 납품" },
      { key: "period", label: "용역 수행 기간", placeholder: "2027.01.05 ~ 2027.02.28", defaultValue: "2027.01.05 ~ 2027.02.28" },
      { key: "fee", label: "용역 대금 및 지급 조건", placeholder: "총 3,000,000원 (착수금 50% / 잔금 50%, 3.3% 원천징수)", defaultValue: "총 3,000,000원 (계약 시 50%, 최종 검수 완료 후 7일 이내 잔금 50%, 사업소득세 3.3% 공제)" },
      { key: "revisions", label: "무료 수정 범위", placeholder: "예: 시안 확정 후 수정 2회 포함, 추가 수정 별도 협의", defaultValue: "초안 납품 후 수정 2회 포함 (범위 외 추가 요청 시 별도 견적)" },
    ],
    clauses: [
      "제1조(독립 당사자) 갑과 을은 근로관계가 아닌 독립된 사업자 지위에서 본 용역 업무를 수행한다.",
      "제2조(검수 및 대금지급) 갑은 납품일로부터 7영업일 이내에 검수 결과를 통지하며, 이의가 없을 경우 검수 완료로 간주하고 잔금을 지급한다.",
      "제3조(저작권 귀속) 최종 대금 완납 시 산출물의 이용권(또는 저작권)은 갑에게 귀속되며, 을은 포트폴리오 목적으로 활용할 수 있다.",
      "제4조(비밀유지) 양 당사자는 계약 수행 중 알게 된 상대방의 기밀정보를 제3자에게 누설하지 않는다.",
    ],
    signerLeftLabel: "갑(위탁자) : {client} (인)",
    signerRightLabel: "을(수탁자) : {contractor} (인)",
    usageGuide: [
      "무제한 수정 요구와 대금 미지급 분쟁을 막기 위해 반드시 '착수금 비율', '무료 수정 횟수', '검수 완료 기한'을 명시하세요.",
    ],
    faqList: [
      { question: "3.3% 원천징수와 부가세(10%)는 어떻게 다른가요?", answer: "개인 프리랜서는 3.3% 사업소득 원천징수 후 지급받으며, 사업자등록이 있는 일반과세자는 세금계산서 발행 시 부가세 10%를 별도 청구합니다." },
    ],
  },
  {
    slug: "nda-confidentiality-agreement",
    name: "비밀유지계약서 (NDA)",
    shortTitle: "비밀유지계약서(NDA) 무료 작성·PDF 저장",
    category: "사업·거래",
    seoTitle: "비밀유지계약서(NDA) 양식 무료 작성·PDF 저장 (스타트업·외주·IR·협업용)",
    seoDescription:
      "사업 제휴, 투자 IR, 외주 개발, 신규 입사 시 기술과 영업비밀 유출을 방지하는 표준 비밀유지계약서(NDA)를 브라우저에서 무료로 작성하고 PDF로 저장하세요.",
    keywords: ["비밀유지계약서 양식", "NDA 양식 무료", "비밀유지서약서 PDF", "영업비밀 보호 계약서"],
    subtitle: "Non-Disclosure Agreement (상호 비밀유지 약정)",
    fields: [
      { key: "partyA", label: "정보제공자(갑)", placeholder: "회사명 / 대표자", defaultValue: "(주)에이테크 / 대표 김갑수" },
      { key: "partyB", label: "정보수령자(을)", placeholder: "회사명 또는 성명", defaultValue: "(주)비파트너 / 대표 이을동" },
      { key: "purpose", label: "비밀정보 제공 목적", placeholder: "예: 공동 서비스 개발 및 사업 제휴 검토", defaultValue: "신규 AI 서비스 공동 사업화 및 기술 제휴 검토" },
      { key: "scope", label: "비밀정보의 범위", placeholder: "소스코드, 고객 데이터, 견적·단가표, 사업계획서 등", defaultValue: "사업계획서, 소스코드, 고객 DB, 단가표, 미공개 기술·경영 자료 일체" },
      { key: "term", label: "비밀유지 존속 기간", placeholder: "예: 계약 종료일로부터 3년간", defaultValue: "계약 체결일로부터 업무 종료 후 3년간" },
      { key: "penalty", label: "위반 시 손해배상", placeholder: "예: 발생한 일체의 실손해 배상", defaultValue: "비밀 유출로 인해 정보제공자에게 발생한 일체의 손해 배상" },
    ],
    clauses: [
      "제1조(목적 외 사용 금지) 정보수령자는 제공받은 비밀정보를 본 계약에 명시된 목적 외의 용도로 복제·사용하거나 제3자에게 공개해서는 안 된다.",
      "제2조(반환 및 폐기) 정보제공자의 요청이 있거나 검토가 종료된 경우, 수령자는 보유한 모든 비밀정보 원본 및 사본을 지체 없이 반환하거나 복구 불가능하게 파기한다.",
      "제3조(예외) 이미 공지된 정보이거나 법령·법원의 명령에 따라 공개가 강제되는 정보는 비밀유지 의무에서 제외한다.",
    ],
    signerLeftLabel: "갑(제공자) : {partyA} (인)",
    signerRightLabel: "을(수령자) : {partyB} (인)",
    usageGuide: [
      "스타트업 IR 자료 공유나 외주 개발사 미팅 전 미리 PDF로 서명·날인해 교환해 두면 아이디어 및 코드 도용 분쟁을 예방할 수 있습니다.",
    ],
    faqList: [
      { question: "상호 NDA와 일방 NDA의 차이는 무엇인가요?", answer: "양측 모두 기밀을 공유하는 제휴 미팅은 상호 NDA를, 발주사가 외주사나 직원에게만 기밀을 제공할 때는 일방 NDA를 주로 사용합니다." },
    ],
  },
  {
    slug: "monthly-rent-receipt",
    name: "월세 영수증 (연말정산·증빙용)",
    shortTitle: "월세 영수증 양식 무료 작성·PDF 저장",
    category: "부동산·임대",
    seoTitle: "월세 영수증 양식 무료 작성·PDF 저장 (2027 연말정산 월세 세액공제용)",
    seoDescription:
      "연말정산 월세 세액공제, 현금 납부 증빙, 회사 주거비 지원 신청용 월세 영수증을 임대인 서명·도장까지 넣어 깔끔한 PDF로 무료 발급하세요.",
    keywords: ["월세 영수증 양식", "연말정산 월세 영수증", "임대료 영수증 무료", "월세 세액공제 서류 PDF"],
    subtitle: "임대료(월세) 수령 영수증",
    fields: [
      { key: "tenant", label: "임차인(세입자) 성명", placeholder: "홍길동", defaultValue: "홍길동" },
      { key: "property", label: "임대차 목적물 주소", placeholder: "서울특별시 OO구 OO로 10, 302호", defaultValue: "서울특별시 관악구 봉천로 100, 302호" },
      { key: "rentPeriod", label: "해당 임대 기간", placeholder: "2026년 1월 ~ 2026년 12월 (12개월분)", defaultValue: "2026년 1월 ~ 2026년 12월 (12개월분)" },
      { key: "amount", label: "수령 금액(월세 합계)", placeholder: "금 육백만원정 (₩6,000,000 / 월 500,000원)", defaultValue: "금 육백만원정 (₩6,000,000 / 월 500,000원)" },
      { key: "payMethod", label: "납부 방법", placeholder: "계좌이체 / 현금", defaultValue: "임대인 계좌이체 완료" },
      { key: "landlord", label: "임대인(집주인) 성명·연락처", placeholder: "김집주 / 010-0000-0000", defaultValue: "김집주 / 010-2222-3333" },
    ],
    clauses: [
      "상기 임대차 목적물에 대한 월세(임대료)를 위와 같이 정히 영수(수령)하였음을 확인합니다.",
      "※ 연말정산 월세 세액공제 신청 시 주민등록등본, 임대차계약서 사본, 계좌이체 확인서(또는 본 영수증)를 함께 제출하세요.",
    ],
    signerLeftLabel: "임차인 : {tenant}",
    signerRightLabel: "임대인(영수자) : {landlord} (인)",
    usageGuide: [
      "계좌이체로 월세를 냈다면 은행 이체확인증만으로 연말정산 월세 세액공제가 가능하며, 현금 납부나 관리비 구분 증빙이 필요할 때 본 영수증을 함께 제출하면 됩니다.",
    ],
    faqList: [
      { question: "집주인 동의 없이도 연말정산 월세 세액공제를 받을 수 있나요?", answer: "네! 임대인 동의 없이 임대차계약서 사본 + 주민등록등본 + 계좌이체 확인증 3종으로 공제 신청이 가능합니다." },
    ],
  },
  {
    slug: "quotation-estimate",
    name: "표준 견적서",
    shortTitle: "표준 견적서 양식 무료 작성·PDF 저장",
    category: "사업·거래",
    seoTitle: "견적서 양식 무료 작성·직인 찍기·PDF 저장 (부가세 자동표기 표준 서식)",
    seoDescription:
      "거래처 제출용 표준 견적서를 공급자 정보·품목·공급가액·부가세(VAT)·유효기간까지 입력해 투명 회사 직인을 찍어 즉시 PDF로 저장하세요.",
    keywords: ["견적서 양식", "견적서 무료 만들기", "표준 견적서 PDF", "프리랜서 견적서 양식", "거래처 견적서"],
    subtitle: "QUOTATION / 표준 견적서",
    fields: [
      { key: "receiver", label: "수신(거래처명)", placeholder: "(주)OO기업 담당자 귀하", defaultValue: "(주)한국상사 구매팀 귀하" },
      { key: "supplier", label: "공급자 상호 / 사업자번호", placeholder: "(주)공급사 / 123-45-67890", defaultValue: "(주)피디에프솔루션 / 123-45-67890" },
      { key: "supplierRep", label: "대표자 / 연락처", placeholder: "대표 김대표 / 02-1234-5678", defaultValue: "대표 김대표 / 02-1234-5678" },
      { key: "items", label: "품목 및 수량·단가 내역", placeholder: "품목별 상세 내역을 줄바꿈하여 작성", defaultValue: "1. PDF·HWP 사내 보안 솔루션 구축 (1식) : ₩2,000,000\n2. 사용자 교육 및 초기 세팅 지원 (1식) : ₩400,000", type: "textarea" },
      { key: "supplyAmount", label: "공급가액 (VAT 별도)", placeholder: "₩2,400,000", defaultValue: "₩2,400,000" },
      { key: "vatAmount", label: "부가가치세 (10%)", placeholder: "₩240,000", defaultValue: "₩240,000" },
      { key: "totalAmount", label: "합계 금액 (VAT 포함)", placeholder: "₩2,640,000", defaultValue: "금 이백육십사만원정 (₩2,640,000)" },
      { key: "validUntil", label: "견적 유효기간 / 결제조건", placeholder: "발행일로부터 14일 / 계약금 50%, 잔금 50%", defaultValue: "발행일로부터 14일간 유효 / 전자세금계산서 발행 후 7일 이내 입금" },
    ],
    clauses: [
      "■ 비고 및 안내사항",
      "1. 상기 금액은 부가가치세(10%)가 포함된 총액입니다.",
      "2. 본 견적 범위 외 추가 요청 사항 발생 시 상호 협의하여 별도 산정합니다.",
    ],
    signerLeftLabel: "수신 : {receiver}",
    signerRightLabel: "공급자 : {supplier} {supplierRep} (직인)",
    usageGuide: [
      "거래처 품의용 견적서는 반드시 부가세 포함/별도 여부를 명확히 기재하고 회사 직인을 날인해 PDF로 보내야 반려되지 않습니다.",
    ],
    faqList: [
      { question: "PDF 견적서에 회사 도장 배경이 하얗게 나오면 어떡하나요?", answer: "아래 '도장 이미지 첨부'에 흰 종이에 찍은 도장 사진을 올리면 자동으로 배경이 투명하게 제거되어 글자 위로 자연스럽게 날인됩니다." },
    ],
  },
  {
    slug: "transaction-statement",
    name: "거래명세서",
    shortTitle: "거래명세서 양식 무료 작성·PDF 저장",
    category: "사업·거래",
    seoTitle: "거래명세서 양식 무료 작성·PDF 저장 (납품·세금계산서 첨부용)",
    seoDescription:
      "물품 납품, 용역 완료 시 세금계산서와 함께 제출하는 표준 거래명세서를 공급자·공급받는자·품목·부가세 내역까지 깔끔한 PDF로 무료 생성하세요.",
    keywords: ["거래명세서 양식", "거래명세서 무료 다운로드", "거래명세서 PDF 작성", "납품 거래명세서"],
    subtitle: "공급받는자 보관용 표준 거래명세서",
    fields: [
      { key: "buyer", label: "공급받는자(거래처)", placeholder: "(주)매입처 / 사업자번호", defaultValue: "(주)한국상사 / 222-81-33333" },
      { key: "seller", label: "공급자 상호 / 사업자번호", placeholder: "(주)공급사 / 123-45-67890", defaultValue: "(주)피디에프솔루션 / 123-45-67890" },
      { key: "tradeDate", label: "거래일자", placeholder: "2027-01-02", defaultValue: TODAY_ISO },
      { key: "items", label: "거래 품목·규격·수량·단가", placeholder: "품목 내역을 줄바꿈하여 입력", defaultValue: "1. PDFPick Desktop 팀 라이선스 (5PC) x 1세트 = ₩135,455\n2. 부가가치세 (10%) = ₩13,545", type: "textarea" },
      { key: "total", label: "합계 금액 (VAT 포함)", placeholder: "₩149,000", defaultValue: "금 일십사만구천원정 (₩149,000)" },
      { key: "note", label: "결제 상태 / 비고", placeholder: "예: 전자세금계산서 발행 완료 / 입금 대기", defaultValue: "전자세금계산서 발행 완료 (입금계좌: 기업은행 000-000000-00-000)" },
    ],
    clauses: [
      "상기와 같이 물품 및 용역을 정히 납품(거래)하였음을 확인합니다.",
    ],
    signerLeftLabel: "인수자(공급받는자) : {buyer} (인)",
    signerRightLabel: "공급자 : {seller} (직인)",
    usageGuide: [
      "관공서·기업 경리팀은 전자세금계산서 외에 품목이 상세히 적힌 거래명세서 PDF를 첨부 서류로 함께 요청하는 경우가 많습니다.",
    ],
    faqList: [
      { question: "거래명세서만으로 부가세 매입세액 공제가 되나요?", answer: "아니요, 거래명세서는 거래 내역 확인용 보조 서류이며, 부가세 공제는 반드시 홈택스 전자세금계산서 또는 카드 매출전표가 필요합니다." },
    ],
  },
  {
    slug: "parental-consent-form",
    name: "법정대리인(부모) 동의서",
    shortTitle: "법정대리인 동의서 무료 작성·PDF 저장",
    category: "관공서·동의서",
    seoTitle: "법정대리인(부모) 동의서 양식 무료 작성·PDF 저장 (미성년자 알바·여권·은행·계좌)",
    seoDescription:
      "미성년자 아르바이트 취업, 은행 통장 개설, 휴대폰 개통, 해외여행·대회 참가용 법정대리인(친권자) 동의서를 30초 만에 작성해 PDF로 무료 저장하세요.",
    keywords: ["법정대리인 동의서 양식", "부모님 동의서 양식", "미성년자 알바 동의서", "친권자 동의서 PDF"],
    subtitle: "미성년자 법률행위·취업·참가 법정대리인 동의서",
    fields: [
      { key: "minor", label: "미성년자(본인) 성명·생년월일", placeholder: "김학생 (2010-04-12)", defaultValue: "김학생 (2010-04-12)" },
      { key: "guardian", label: "법정대리인(부모) 성명·관계", placeholder: "김부모 (부 / 모)", defaultValue: "김부모 (부)" },
      { key: "guardianContact", label: "법정대리인 연락처·주소", placeholder: "010-0000-0000 / 주소", defaultValue: "010-1234-5678 / 서울특별시 노원구 동일로 100" },
      { key: "target", label: "동의 대상 기관/회사", placeholder: "예: OO카페 / OO은행 / OO대회 조직위원회", defaultValue: "OO주식회사(또는 제출 기관명)" },
      { key: "consentDetail", label: "동의 내용 및 기간", placeholder: "예: 2027.01.02 ~ 2027.02.28 아르바이트 근로계약 체결 동의", defaultValue: "상기 미성년자의 아르바이트 근로계약 체결 및 관련 업무 수행에 이의 없이 동의합니다." },
    ],
    clauses: [
      "본인은 위 미성년자의 법정대리인(친권자)으로서 기재된 사항에 대하여 충분히 이해하고 자발적으로 동의함을 확인합니다.",
      "※ 제출 시 가족관계증명서(상세) 및 법정대리인 신분증 사본을 함께 첨부하시기 바랍니다.",
    ],
    signerLeftLabel: "미성년자 본인 : {minor} (서명)",
    signerRightLabel: "법정대리인 : {guardian} (서명 또는 인)",
    usageGuide: [
      "청소년(만 18세 미만) 근로 채용 시 사업장은 친권자 동의서와 가족관계증명서를 사업장에 반드시 비치해야 합니다.",
    ],
    faqList: [
      { question: "부모 중 한 분만 서명해도 되나요?", answer: "일반 알바 동의서는 친권자 1인의 서명으로 가능하나, 금융·법률 기관에 따라 부모 공동 서명을 요구할 수 있습니다." },
    ],
  },
  {
    slug: "personal-info-consent",
    name: "개인정보 수집·이용 동의서",
    shortTitle: "개인정보 수집·이용 동의서 무료 작성·PDF 저장",
    category: "관공서·동의서",
    seoTitle: "개인정보 수집·이용 동의서 양식 무료 작성·PDF 저장 (채용·행사·고객용)",
    seoDescription:
      "개인정보보호법 기준에 맞춘 수집 목적·항목·보유기간·거부권 고지가 모두 포함된 개인정보 수집·이용 동의서를 무료로 작성해 PDF로 저장하세요.",
    keywords: ["개인정보 수집 이용 동의서 양식", "개인정보 동의서 무료", "채용 개인정보 동의서 PDF"],
    subtitle: "개인정보보호법 제15조 및 제17조에 따른 고지 및 동의서",
    fields: [
      { key: "org", label: "수집 기관 / 회사명", placeholder: "(주)한국비즈니스", defaultValue: "(주)한국비즈니스" },
      { key: "purpose", label: "수집 및 이용 목적", placeholder: "예: 채용 전형 진행, 입사자 인사관리, 행사 안내", defaultValue: "신규 채용 전형 진행, 본인 확인 및 결과 통보" },
      { key: "items", label: "수집하는 개인정보 항목", placeholder: "성명, 생년월일, 연락처, 이메일, 경력사항", defaultValue: "성명, 생년월일, 휴대전화번호, 이메일, 주소, 학력 및 경력사항" },
      { key: "retention", label: "보유 및 이용 기간", placeholder: "예: 목적 달성 후 즉시 파기 (최대 1년)", defaultValue: "수집·이용 목적 달성 시까지 (채용 종료 후 180일 이내 즉시 파기)" },
      { key: "subject", label: "동의자(정보주체) 성명", placeholder: "홍길동", defaultValue: "홍길동" },
    ],
    clauses: [
      "■ 동의 거부권 및 불이익 안내",
      "정보주체는 개인정보 수집·이용 동의를 거부할 권리가 있습니다. 다만 필수 항목에 대한 동의를 거부할 경우 채용 전형 또는 서비스 제공이 제한될 수 있습니다.",
      "본인은 위 내용을 충분히 숙지하였으며 개인정보 수집 및 이용에 [ ✔ 동의합니다 ].",
    ],
    signerLeftLabel: "수집기관 : {org}",
    signerRightLabel: "동의자 본인 : {subject} (서명 또는 인)",
    usageGuide: [
      "개인정보보호법상 4대 필수 고지사항(①수집 목적 ②수집 항목 ③보유·이용 기간 ④동의 거부권 및 불이익)이 빠짐없이 들어가야 유효합니다.",
    ],
    faqList: [
      { question: "주민등록번호를 수집해도 되나요?", answer: "법령상 구체적 근거(근로소득 원천징수, 4대보험 신고 등)가 없는 일반 이벤트·채용 지원 단계에서는 주민등록번호 수집이 원칙적으로 금지됩니다." },
    ],
  },
  {
    slug: "settlement-agreement",
    name: "합의서 (분쟁·민사·사고 해결용)",
    shortTitle: "합의서 양식 무료 작성·PDF 저장",
    category: "금융·법률",
    seoTitle: "합의서 양식 무료 작성·PDF 저장 (교통사고·폭행·층간소음·민사 분쟁 표준)",
    seoDescription:
      "교통사고, 경미한 분쟁, 손해배상, 민·형사 사건 해결 시 추후 이의제기 금지 조항까지 명확히 담은 표준 합의서를 무료로 작성해 PDF로 저장하세요.",
    keywords: ["합의서 양식", "교통사고 합의서 양식", "민사 합의서 무료 다운로드", "합의서 PDF 작성"],
    subtitle: "분쟁 종결 및 손해배상 합의서",
    fields: [
      { key: "partyA", label: "갑 (피해자 / 권리자)", placeholder: "성명 / 생년월일 / 연락처", defaultValue: "홍길동 (1987-02-14) / 010-1111-2222" },
      { key: "partyB", label: "을 (가해자 / 지급인)", placeholder: "성명 / 생년월일 / 연락처", defaultValue: "김상대 (1985-09-30) / 010-3333-4444" },
      { key: "incident", label: "사건 개요 (일시·장소·내용)", placeholder: "예: 2027.01.01 OO구 OO앞 차량 접촉사고 건", defaultValue: "2027년 1월 1일 서울 OO구에서 발생한 차량 접촉사고(또는 분쟁 사건)에 관한 건" },
      { key: "amount", label: "합의금 및 지급 방법", placeholder: "금 일백만원정 (₩1,000,000) 즉시 계좌이체", defaultValue: "금 일백만원정 (₩1,000,000) — 합의서 작성과 동시에 갑의 계좌로 일시 지급" },
      { key: "specialTerms", label: "특약 사항", placeholder: "예: 처벌불원서 제출 포함", defaultValue: "합의금 수령 완료 시 형사 처벌을 원하지 않으며(처벌불원), 일체의 민사상 손해배상 청구를 포기한다." },
    ],
    clauses: [
      "제1조(합의 성립) 갑과 을은 위 사건에 관하여 원만히 합의하며, 을은 약정된 합의금을 기한 내 갑에게 지급한다.",
      "제2조(부제소 합의) 갑은 합의금을 전액 수령한 이후 본 사건과 관련하여 을에게 민·형사상 어떠한 이의나 추가 청구를 제기하지 않는다.",
      "제3조(효력) 본 합의서는 2부를 작성하여 갑과 을이 서명·날인 후 각 1부씩 보관한다.",
    ],
    signerLeftLabel: "갑(피해자) : {partyA} (인)",
    signerRightLabel: "을(지급인) : {partyB} (인)",
    usageGuide: [
      "합의금은 반드시 현금보다 계좌이체로 주고받아 입금 증빙을 남기고, 쌍방 신분증 대조 후 서명·날인하는 것이 안전합니다.",
    ],
    faqList: [
      { question: "합의서를 쓴 뒤에도 합의금을 안 주면 어떻게 되나요?", answer: "합의금 지급이 완료되어야 효력이 발생한다는 조건(정지조건)을 명시하면 미지급 시 합의 효력이 발생하지 않습니다." },
    ],
  },
  {
    slug: "memorandum-of-understanding",
    name: "업무협약서 (MOU)",
    shortTitle: "업무협약서(MOU) 무료 작성·PDF 저장",
    category: "사업·거래",
    seoTitle: "업무협약서(MOU) 양식 무료 작성·PDF 저장 (기업·기관·스타트업 제휴용)",
    seoDescription:
      "기업 간 사업 제휴, 정부지원사업 가점 증빙, 산학협력용 표준 업무협약서(MOU)를 무료로 작성하고 양사 법인도장을 찍어 깔끔한 PDF로 저장하세요.",
    keywords: ["업무협약서 양식", "MOU 양식 무료", "사업제휴 MOU PDF", "정부지원사업 MOU 양식"],
    subtitle: "Memorandum of Understanding (상호 업무협력 협약)",
    fields: [
      { key: "orgA", label: "협약기관 갑", placeholder: "(주)에이컴퍼니 대표 김갑수", defaultValue: "(주)에이컴퍼니 대표이사 김갑수" },
      { key: "orgB", label: "협약기관 을", placeholder: "(주)비파트너스 대표 이을동", defaultValue: "(주)비파트너스 대표이사 이을동" },
      { key: "goal", label: "협약 목적", placeholder: "예: 공동 마케팅 및 솔루션 유통 협력", defaultValue: "상호 보유한 기술력과 네트워크를 결합한 공동 사업 추진 및 시장 확대" },
      { key: "areas", label: "주요 협력 분야", placeholder: "구체적 협력 항목 2~3가지", defaultValue: "1. 공동 서비스 기획 및 기술 교류\n2. 공동 영업·마케팅 및 고객 추천\n3. 정부지원사업 및 R&D 과제 컨소시엄 협력", type: "textarea" },
      { key: "term", label: "협약 유효기간", placeholder: "체결일로부터 1년 (자동 연장)", defaultValue: "협약 체결일로부터 1년간 (만료 1개월 전 별도 통지 없을 시 1년 자동 연장)" },
    ],
    clauses: [
      "제1조(신의성실) 양 기관은 본 협약의 목적 달성을 위해 신의와 성실로써 상호 협력한다.",
      "제2조(법적 구속력) 본 협약서는 상호 협력 의사를 확인하는 기본 문서로서, 구체적인 비용 분담 및 권리·의무는 별도의 본 계약으로 정한다.",
      "제3조(비밀유지) 양 기관은 협약 이행 과정에서 취득한 상대방의 기밀사항을 사전 서면 동의 없이 외부에 공개하지 않는다.",
    ],
    signerLeftLabel: "갑 : {orgA} (직인)",
    signerRightLabel: "을 : {orgB} (직인)",
    usageGuide: [
      "예비창업패키지·초기창업패키지 등 정부지원사업 가점 증빙으로 MOU를 제출할 때는 양사 직인 날인과 구체적 협력 분야를 반드시 기재하세요.",
    ],
    faqList: [
      { question: "MOU는 법적 강제력이 있나요?", answer: "일반적인 MOU는 상호 협력 의향서 성격이라 손해배상 강제력은 없으며(비밀유지 조항 제외), 실제 거래 시 별도 본 계약을 체결합니다." },
    ],
  },
  {
    slug: "oath-pledge-form",
    name: "서약서 (보안·입사·이행 각서)",
    shortTitle: "서약서·각서 양식 무료 작성·PDF 저장",
    category: "노무·인사",
    seoTitle: "서약서 양식 무료 작성·PDF 저장 (신규 입사 보안서약서·이행각서 표준)",
    seoDescription:
      "신규 입사자 정보보안 서약서, 사내 규정 준수 서약서, 거래 이행 각서를 30초 만에 무료로 작성하고 서명 후 A4 PDF로 저장하세요.",
    keywords: ["서약서 양식", "보안서약서 양식 무료", "입사 서약서 PDF", "이행각서 양식"],
    subtitle: "보안 준수 및 성실 이행 서약서",
    fields: [
      { key: "targetOrg", label: "수신 (회사/기관명)", placeholder: "(주)한국비즈니스 대표이사 귀하", defaultValue: "(주)한국비즈니스 대표이사 귀하" },
      { key: "dept", label: "소속 / 직위", placeholder: "개발팀 / 사원", defaultValue: "서비스개발팀 / 매니저" },
      { key: "name", label: "서약인 성명·생년월일", placeholder: "홍길동 (1994-06-15)", defaultValue: "홍길동 (1994-06-15)" },
      { key: "pledgeItems", label: "서약 핵심 내용", placeholder: "보안 준수, 고객정보 보호, 사내 규정 준수 등", defaultValue: "1. 재직 중 및 퇴사 후에도 업무상 취득한 회사 기밀·소스코드·고객 개인정보를 외부에 유출하지 않는다.\n2. 회사의 정보보안 정책과 취업규칙을 성실히 준수한다.\n3. 위반 시 관계 법령 및 사규에 따른 민·형사상 책임을 감수한다.", type: "textarea" },
    ],
    clauses: [
      "상기 본인은 위 서약 사항을 명확히 숙지하고 성실히 이행할 것을 서약합니다.",
    ],
    signerLeftLabel: "수신 : {targetOrg}",
    signerRightLabel: "서약인 : {name} (서명 또는 인)",
    usageGuide: [
      "신규 입사 온보딩 또는 외주 개발자 계정 발급 전 서약서를 받아 PDF로 보관하면 ISMS·보안 감사 대응에 유용합니다.",
    ],
    faqList: [
      { question: "퇴사 시에도 보안서약서를 다시 받아야 하나요?", answer: "네, 입사 시와 퇴사 시 각각 서약서를 받아두면 영업비밀 침해 분쟁 시 보호 조치를 다했다는 증거가 됩니다." },
    ],
  },
  {
    slug: "leave-of-absence-application",
    name: "휴가·휴직 신청서",
    shortTitle: "휴가·휴직 신청서 무료 작성·PDF 저장",
    category: "노무·인사",
    seoTitle: "휴가신청서·휴직신청서 양식 무료 작성·PDF 저장 (연차·병가·육아휴직)",
    seoDescription:
      "연차휴가, 병가, 경조사, 육아휴직 신청서를 기간·사유·업무대행자 항목까지 깔끔하게 입력해 회사 제출용 A4 PDF로 무료 저장하세요.",
    keywords: ["휴가신청서 양식", "연차신청서 무료", "휴직신청서 양식", "육아휴직 신청서 PDF"],
    subtitle: "연차·병가·휴직 신청서",
    fields: [
      { key: "dept", label: "소속 부서 / 직위", placeholder: "기획팀 / 대리", defaultValue: "경영기획팀 / 대리" },
      { key: "name", label: "신청인 성명", placeholder: "홍길동", defaultValue: "홍길동" },
      { key: "leaveType", label: "신청 구분", placeholder: "연차 / 반차 / 병가 / 경조사 / 육아휴직", defaultValue: "연차유급휴가 (또는 육아휴직)" },
      { key: "period", label: "신청 기간 및 일수", placeholder: "2027.01.15 ~ 2027.01.17 (3일간)", defaultValue: "2027.01.15 ~ 2027.01.17 (총 3일간)" },
      { key: "reason", label: "신청 사유", placeholder: "개인 사정 / 가족 돌봄 / 건강 회복 등", defaultValue: "개인 휴식 및 가족 행사" },
      { key: "backup", label: "업무 대행자 및 비상연락처", placeholder: "김동료 대리 / 010-1234-5678", defaultValue: "김동료 대리 / 비상연락처 010-1234-5678" },
    ],
    clauses: [
      "위와 같이 휴가(휴직)를 신청하오니 승인하여 주시기 바라며, 부재 중 업무 공백이 없도록 인수인계를 완료하겠습니다.",
    ],
    signerLeftLabel: "승인권자(부서장) : (서명)",
    signerRightLabel: "신청인 : {name} (서명 또는 인)",
    usageGuide: [
      "육아휴직은 개시 예정일 30일 전까지 사업주에게 서면 신청해야 법적 보호를 받을 수 있습니다.",
    ],
    faqList: [
      { question: "병가 신청 시 진단서를 꼭 첨부해야 하나요?", answer: "회사 취업규칙에 따라 3일 이상 연속 병가 시 의사 진단서나 소견서 PDF 첨부를 요구하는 경우가 많습니다." },
    ],
  },
  {
    slug: "real-estate-lease-confirmation",
    name: "무상거주사실확인서 (임대차 확인서)",
    shortTitle: "무상거주사실확인서 무료 작성·PDF 저장",
    category: "부동산·임대",
    seoTitle: "무상거주사실확인서 양식 무료 작성·PDF 저장 (청약·전세대출·사업자등록·장학금)",
    seoDescription:
      "부모님·가족 소유 주택 거주 시 은행 대출, 청약, 국가장학금, 1인 사업자등록(비상주) 제출용 무상거주사실확인서를 무료로 작성해 PDF로 저장하세요.",
    keywords: ["무상거주사실확인서 양식", "무상임대차계약서 무료", "부모님집 사업자등록 무상임대", "무상거주확인서 PDF"],
    subtitle: "부동산 무상 거주·사용 사실 확인서",
    fields: [
      { key: "owner", label: "소유자(임대인) 성명·생년월일", placeholder: "김소유 (1958-10-05)", defaultValue: "김소유 (1958-10-05)" },
      { key: "resident", label: "거주자(사용자) 성명·관계", placeholder: "김자녀 (1990-03-20 / 자)", defaultValue: "김자녀 (1990-03-20 / 자녀)" },
      { key: "address", label: "해당 부동산 소재지", placeholder: "등기부등본상 정확한 도로명 주소", defaultValue: "서울특별시 강동구 천호대로 100, 101동 1203호" },
      { key: "period", label: "무상 거주(사용) 기간", placeholder: "2024.01.01 ~ 현재 (계속 거주)", defaultValue: "2024.01.01 ~ 현재 (무상 거주 중)" },
      { key: "purpose", label: "제출처 / 용도", placeholder: "예: 은행 전세대출 심사 / 세무서 사업자등록 / 장학재단", defaultValue: "금융기관 및 관공서 제출용" },
    ],
    clauses: [
      "상기 부동산 소유자는 위 거주자(사용자)가 임대차 보증금 및 월세 지급 없이 무상으로 거주(사용)하고 있음을 사실대로 확인합니다.",
      "※ 필요 시 소유자 신분증 사본 및 부동산 등기부등본을 함께 첨부하여 제출하세요.",
    ],
    signerLeftLabel: "거주자(확인인) : {resident} (서명)",
    signerRightLabel: "부동산 소유자 : {owner} (인)",
    usageGuide: [
      "부모님 집 주소로 개인사업자를 낼 때는 홈택스 신청 시 본 확인서(무상임대차 확인서) PDF와 등기부등본을 함께 업로드하면 됩니다.",
    ],
    faqList: [
      { question: "가족이 아닌 지인 집에서도 무상거주사실확인서를 쓸 수 있나요?", answer: "네, 실제 보증금·월세 없이 무상 거주하는 사실이 맞다면 소유자의 확인 서명·날인으로 작성할 수 있습니다." },
    ],
  },
  {
    slug: "meeting-minutes",
    name: "표준 회의록 (법인·정부지원사업용)",
    shortTitle: "회의록 양식 무료 작성·PDF 저장",
    category: "사업·거래",
    seoTitle: "회의록 양식 무료 작성·PDF 저장 (정부지원사업 회의비 증빙·법인 이사회)",
    seoDescription:
      "정부지원사업 회의비 집행 증빙, 스타트업 주간 회의, 법인 이사회 의사록용 표준 회의록을 참석자·안건·결정사항까지 깔끔한 PDF로 무료 작성하세요.",
    keywords: ["회의록 양식", "정부지원사업 회의록 양식", "회의비 증빙 회의록 PDF", "법인 회의록 무료"],
    subtitle: "회의 결과 기록 및 증빙 서류",
    fields: [
      { key: "title", label: "회의명", placeholder: "예: 2027년 1분기 신규 서비스 기획 및 자문 회의", defaultValue: "2027년 1분기 서비스 고도화 및 마케팅 전략 회의" },
      { key: "datetime", label: "회의 일시 및 장소", placeholder: "2027.01.02 14:00~15:30 / 본사 대회의실", defaultValue: "2027.01.02 14:00 ~ 15:30 / 본사 회의실" },
      { key: "attendees", label: "참석자 명단 (소속·성명)", placeholder: "내부 3명, 외부 자문위원 1명", defaultValue: "김대표(대표이사), 홍길동(개발팀장), 박기획(매니저), 외부위원 이자문" },
      { key: "agenda", label: "주요 논의 안건 및 회의 내용", placeholder: "안건별 핵심 논의 내용을 작성하세요", defaultValue: "1. 1분기 핵심 제품 로드맵 및 일정 확정\n2. B2B 고객 확보 및 오프라인 설치판 배포 전략 검토\n3. 정부지원사업 제출 서류 및 예산 집행 점검", type: "textarea" },
      { key: "decisions", label: "결정사항 및 향후 액션 아이템", placeholder: "담당자 및 마감일 포함", defaultValue: "1. 1월 15일까지 베타 배포 및 고객 테스트 완료 (담당: 홍길동)\n2. 차기 점검 회의 1월 20일 진행 예정", type: "textarea" },
    ],
    clauses: [
      "위 회의 내용은 사실과 다름이 없음을 확인하며, 향후 업무 및 증빙 자료로 보관합니다.",
    ],
    signerLeftLabel: "작성자 : (서명)",
    signerRightLabel: "확인자(대표/의장) : (인)",
    usageGuide: [
      "정부지원사업(예창패·초창패·R&D) 회의비 영수증 정산 시 반드시 외부 참석자가 포함된 회의록 PDF와 카드 영수증을 함께 첨부해야 불인정을 피할 수 있습니다.",
    ],
    faqList: [
      { question: "회의록에 회의비 영수증 사진을 같이 합칠 수 있나요?", answer: "네! 본 회의록을 PDF로 저장한 뒤, 영수증 사진을 [JPG PDF 변환](/image-to-pdf) 후 [PDF 합치기](/merge-pdf)로 하나로 묶어 제출하시면 완벽합니다." },
    ],
  },
];

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "노무·인사",
  "금융·법률",
  "부동산·임대",
  "사업·거래",
  "관공서·동의서",
];

export function getTemplateBySlug(slug: string): DocumentTemplate | undefined {
  return DOCUMENT_TEMPLATES.find((t) => t.slug === slug);
}
