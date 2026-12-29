"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language =
  | "ko"
  | "en"
  | "ja"
  | "zh"
  | "zh-TW"
  | "es"
  | "fr"
  | "de"
  | "it"
  | "pt"
  | "ru"
  | "vi"
  | "th"
  | "id"
  | "hi"
  | "ar"
  | "tr"
  | "nl";

export interface LanguageOption {
  code: Language;
  label: string;
  flag: string;
  initial: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "ko", label: "한국어", flag: "🇰🇷", initial: "KR" },
  { code: "en", label: "English", flag: "🇺🇸", initial: "US" },
  { code: "ja", label: "日本語", flag: "🇯🇵", initial: "JP" },
  { code: "zh", label: "简体中文", flag: "🇨🇳", initial: "CN" },
  { code: "zh-TW", label: "繁體中文", flag: "🇹🇼", initial: "TW" },
  { code: "es", label: "Español", flag: "🇪🇸", initial: "ES" },
  { code: "fr", label: "Français", flag: "🇫🇷", initial: "FR" },
  { code: "de", label: "Deutsch", flag: "🇩🇪", initial: "DE" },
  { code: "it", label: "Italiano", flag: "🇮🇹", initial: "IT" },
  { code: "pt", label: "Português", flag: "🇧🇷", initial: "PT" },
  { code: "ru", label: "Русский", flag: "🇷🇺", initial: "RU" },
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳", initial: "VN" },
  { code: "th", label: "ภาษาไทย", flag: "🇹🇭", initial: "TH" },
  { code: "id", label: "Bahasa Indonesia", flag: "🇮🇩", initial: "ID" },
  { code: "hi", label: "हिन्दी", flag: "🇮🇳", initial: "IN" },
  { code: "ar", label: "العربية", flag: "🇸🇦", initial: "AR" },
  { code: "tr", label: "Türkçe", flag: "🇹🇷", initial: "TR" },
  { code: "nl", label: "Nederlands", flag: "🇳🇱", initial: "NL" },
];

const koDict = {
  // Brand
  brand_name: "pdfpick (피디에프픽)",
  nav_brand_tag: "귀여운 래서팬더와 함께하는 100% 무료 & 보안 PDF!",
  nav_all_tools: "모든 PDF 도구",
  nav_convert_pdf: "PDF 변환",
  nav_to_pdf: "PDF로 변환",
  nav_from_pdf: "PDF에서 변환",
  nav_guides: "가이드 & 팁",
  nav_privacy_badge: "서버 저장 0%",
  nav_free_badge: "로그인 없이 무제한 무료",

  // Tool names
  tool_edit: "PDF 편집",
  tool_edit_desc: "텍스트 입력, 손글씨 서명, 형광펜, 도형, 화이트아웃(가리기)을 자유롭게 편집하세요.",
  tool_translate: "PDF 번역",
  tool_translate_desc: "한국어, 영어, 일본어 등 18개 언어로 무료 번역하고 번역본 및 대조본 PDF를 생성합니다.",
  tool_merge: "PDF 합치기",
  tool_merge_desc: "여러 PDF를 하나의 문서로 병합",
  tool_split: "PDF 나누기",
  tool_split_desc: "원하는 페이지만 추출 및 낱장 분할",
  tool_compress: "PDF 압축",
  tool_compress_desc: "품질 저하 없이 파일 용량을 대폭 축소",
  tool_rotate: "PDF 회전",
  tool_rotate_desc: "문서 각도 90도/180도 회전",
  tool_ocr: "PDF 텍스트/OCR",
  tool_ocr_desc: "문서 속 텍스트 자동 추출",
  tool_page_numbers: "PDF 페이지 번호",
  tool_page_numbers_desc: "원하는 위치에 페이지 번호 일괄 삽입",
  tool_watermark: "PDF 워터마크",
  tool_watermark_desc: "대외비·기밀 문서 반투명 워터마크 추가",
  tool_organize: "PDF 페이지 정리·삭제",
  tool_organize_desc: "썸네일 드래그로 페이지 순서 변경·삭제·복제·회전",
  tool_protect: "PDF 비밀번호 잠금",
  tool_protect_desc: "AES-256 암호화로 기밀 PDF 열기·인쇄·복사 잠금",
  tool_unlock: "PDF 비밀번호 해제",
  tool_unlock_desc: "비밀번호 및 인쇄·복사 제한이 걸린 PDF 즉시 해제",
  tool_compare: "PDF 문서 비교",
  tool_compare_desc: "두 PDF의 수정된 영역을 픽셀·텍스트 Diff로 한눈에 대조",
  tool_crop: "PDF 여백 자르기",
  tool_crop_desc: "스캔 검은 테두리와 불필요한 여백을 무손실 벡터로 크롭",
  tool_sign: "PDF 전자서명·투명 도장",
  tool_sign_desc: "손글씨 서명·이름 서명·흰 배경 자동 투명화 도장을 계약서에 날인",
  tool_metadata: "PDF 메타데이터 편집·삭제",
  tool_metadata_desc: "작성자·제작기 등 개인정보 흔적 원클릭 삭제(블라인드 제출) 및 속성 수정",
  tool_flatten: "PDF 평탄화(Flatten)",
  tool_flatten_desc: "입력 양식·서명·주민번호 가리기 레이어를 수정·복구 불가하게 영구 고정",

  // Media & Video Tools
  nav_media_tools: "동영상 & 미디어 도구",
  tool_compress_video: "동영상 압축",
  tool_compress_video_desc: "화질 저하 없이 MP4, MOV 용량을 최대 80% 줄이기",
  tool_video_to_gif: "동영상 GIF 변환",
  tool_video_to_gif_desc: "동영상을 웹 커뮤니티/카톡용 고화질 움직이는 짤(GIF)로 변환",
  tool_compress_image: "이미지 압축·포맷 변환",
  tool_compress_image_desc: "JPG, PNG, WebP 사진 용량을 최대 80% 일괄 압축 및 리사이즈",

  // Conversions TO PDF
  tool_img_to_pdf: "JPG PDF 변환",
  tool_img_to_pdf_desc: "JPG, PNG 이미지를 고화질 PDF로 변환",
  tool_word_to_pdf: "워드 PDF 변환",
  tool_word_to_pdf_desc: "Word (.docx) 문서를 PDF로 즉시 변환",
  tool_ppt_to_pdf: "파워포인트 PDF 변환",
  tool_ppt_to_pdf_desc: "PowerPoint (.pptx) 슬라이드를 PDF로 변환",
  tool_excel_to_pdf: "엑셀 PDF 변환",
  tool_excel_to_pdf_desc: "Excel (.xlsx) 스프레드시트를 PDF로 변환",
  tool_html_to_pdf: "HTML PDF 변환",
  tool_html_to_pdf_desc: "웹페이지 HTML 코드를 PDF로 렌더링",

  // Conversions FROM PDF
  tool_pdf_to_img: "PDF JPG 변환",
  tool_pdf_to_img_desc: "PDF 각 페이지를 고화질 JPG 이미지로 저장",
  tool_extract_images: "PDF 속 사진 추출",
  tool_extract_images_desc: "PDF 본문에 삽입된 원본 이미지·사진만 골라 일괄 추출(ZIP)",
  tool_pdf_to_word: "PDF 워드 변환",
  tool_pdf_to_word_desc: "PDF 문서를 편집 가능한 Word (.docx)로 추출",
  tool_pdf_to_ppt: "PDF POWERPOINT 변환",
  tool_pdf_to_ppt_desc: "PDF 문서를 파워포인트 (.pptx) 슬라이드로 변환",
  tool_pdf_to_excel: "PDF 엑셀 변환",
  tool_pdf_to_excel_desc: "PDF 표 데이터를 엑셀 (.xlsx) 시트로 추출",
  tool_pdf_to_pdfa: "PDF PDF/A로 변환",
  tool_pdf_to_pdfa_desc: "ISO 19005-1 장기 보관 표준 PDF/A 규격 변환",
  tool_pdf_to_hwp: "PDF 한글(HWP/HWPX) 변환",
  tool_pdf_to_hwp_desc: "PDF 문서를 공공기관 표준 한글(.hwpx / .hwp)로 변환",
  tool_hwp_to_pdf: "한글(HWP/HWPX) PDF·워드 변환",
  tool_hwp_to_pdf_desc: "한글(.hwpx, .hwp) 문서를 PDF, Word(.docx), Excel(.xlsx), 텍스트로 즉시 변환",

  // Common Buttons & Labels
  btn_select_files: "파일 선택하기",
  drop_title_default: "여기에 파일을 끌어다 놓으세요",
  drop_subtitle_default: "또는 아래 버튼을 클릭하여 파일 선택",
  drop_note_privacy: "🔒 100% 로컬 브라우저 처리 (서버 저장 없음)",
  drop_note_limit: "최대 무제한 용량 지원",
  processing_title: "래서팬더가 문서를 안전하게 변환 중입니다...",
  processing_desc: "잠시만 기다려 주세요. 변환이 완료되면 즉시 다운로드가 시작됩니다.",
  processing_badge: "100% 브라우저 메모리 로컬 처리",
  btn_download_again: "파일 다운로드",
  btn_reset: "전체 초기화",
  btn_add_files: "파일 추가하기",
  ad_label: "광고 / ADVERTISEMENT",
  ad_placeholder_title: "Google AdSense 수익화 광고 최적화 영역",
  ad_placeholder_desc: "구글 애드센스 승인 후 게시자 ID와 슬롯 번호를 입력하면 이 자리에 반응형 고수익 광고가 자동으로 게재됩니다.",
  nav_core_tools: "PDF 편집 도구",
  badge_free_utility: "100% 무료 유틸리티",
  badge_no_server: "서버 전송 없음 (로컬 안심 처리)",
  badge_no_login: "로그인 / 회원가입 불필요",
  badge_unlimited_free: "초고속 무제한 무료",
  home_convert_btn: "변환하기",
  home_extract_btn: "추출하기",
  sponsor_snack_btn: "래서팬더 간식 후원 ☕",

  // Dropzone strings
  drop_badge_secure: "100% 로컬 안심 첨부",
  drop_mascot_bubble: "여기 쏙 놓아주세요! 🐾",
  drop_drag_title: "손을 놓으시면 바로 첨부됩니다!",
  drop_drag_desc: "버튼 위든 박스 안이든, 어디에 놓으셔도 안전하게 즉시 등록됩니다.",
  drop_action_drop: "여기에 바로 놓기 (Drop)",

  // Mascot
  home_mascot_bubble: "안녕! 난 마이픽 래서팬더야 🐾 어떤 문서든 나한테 맡겨줘!",

  // Video compression tool specific
  video_title: "동영상 압축 (MP4 / MOV)",
  video_header_sub: "MP4 / MOV 용량 줄이기",
  video_desc: "카카오톡 전송, 이메일 첨부용으로 화질 저하 없이 동영상 용량을 최대 80% 줄이세요. 100% 브라우저 로컬 안전 처리.",
  video_tag: "신규 기능",
  video_drop_title: "압축할 동영상 파일을 선택하세요",
  video_drop_subtitle: "MP4, MOV, WebM, MKV 등 모든 동영상 지원 (서버 전송 없음)",
  video_badge_local: "100% 기기 로컬 처리 (서버 저장 없음)",
  video_badge_hardware: "하드웨어 가속 고속 인코딩",
  video_badge_mobile: "모바일(아이폰/갤럭시) 완벽 지원",
  video_step_level: "압축 강도 선택",
  video_step_level_desc: "원하는 화질과 용량 수준을 선택하세요",
  video_opt_extreme_title: "초강력 압축 (카카오톡/메일용)",
  video_opt_extreme_sub: "최대 70~85% 용량 절감",
  video_opt_extreme_desc: "카카오톡 전송, 이메일 첨부, 웹 게시판 업로드에 가장 알맞게 용량을 대폭 압축합니다.",
  video_opt_extreme_badge: "용량 최소화",
  video_opt_rec_title: "권장 압축 (표준 밸런스)",
  video_opt_rec_sub: "약 40~60% 용량 절감",
  video_opt_rec_desc: "선명한 화질과 확실한 용량 다이어트의 황금 밸런스를 맞춘 가장 추천하는 옵션입니다.",
  video_opt_rec_badge: "가장 추천",
  video_opt_less_title: "고화질 유지 (가벼운 압축)",
  video_opt_less_sub: "약 20~30% 용량 절감",
  video_opt_less_desc: "원본 해상도와 디테일을 최대한 보존하면서 비효율적인 비트레이트만 스마트하게 다듬습니다.",
  video_opt_less_badge: "화질 우선",
  video_selected: "선택됨",
  video_btn_compress: "동영상 압축하기",
  video_compressing: "동영상 압축 중...",
  video_btn_reset: "새로운 동영상 압축하기",
  video_result_title: "동영상 압축 완료!",
  video_result_desc: "브라우저 로컬 가속으로 파일 용량이 대폭 절감되었습니다.",
  video_original: "원본 크기",
  video_compressed: "압축 후 크기",
  video_saved: "절감 용량",

  // Home
  home_hero_tag: "귀여운 래서팬더와 함께 • 로그인 없는 무제한 무료 도구",
  home_hero_title1: "가장 빠르고 안전한",
  home_hero_title2: "pdfpick 온라인 PDF",
  home_hero_desc: "귀여운 래서팬더와 함께 파일 업로드 없이 안전하게 PDF를 합치고, 압축하고, 오피스 문서로 상호 변환하세요. 모든 작업은 브라우저에서 100% 로컬로 처리됩니다.",
  home_tools_title: "pdfpick 추천 인기 도구",
  home_tools_subtitle: "필요한 작업을 선택하시면 즉시 도구 페이지로 이동합니다.",
  home_use_now: "지금 사용하기",
  home_why_title: "왜 수많은 사용자가 pdfpick을 선택할까요?",
  home_table_title: "기존 유료 사이트 vs pdfpick 비교",

  // Footer
  footer_security_title: "완벽한 개인정보 및 문서 보안 보장",
  footer_security_desc: "pdfpick는 귀하의 파일을 어떤 원격 서버에도 전송하거나 저장하지 않습니다. 모든 변환 및 가공은 100% 브라우저 로컬 환경에서 즉시 실행됩니다.",
  footer_privacy_leak: "0% 데이터 외부 유출",
  footer_about: "귀여운 래서팬더와 함께 누구나 로그인 없이, 비용 걱정 없이 가장 쉽고 빠르게 PDF를 편집하고 변환할 수 있는 차세대 웹 유틸리티 서비스입니다.",
  footer_col_tools: "인기 변환 도구",
  footer_col_tech: "기술 및 보안",
  footer_col_legal: "고객지원 & 정책",
  footer_privacy_link: "개인정보처리방침",
  footer_terms_link: "서비스 이용약관",
  footer_contact_link: "문의하기 & 제안",
  footer_rights: "All rights reserved. 무단 복제 및 재배포를 금합니다.",

  // Guides UI (ko)
  guides_hero_badge: "pdfpick 실무 매거진 & 지식 허브",
  guides_hero_title: "PDF 활용 가이드 & 실무 꿀팁",
  guides_hero_desc: "이메일 첨부파일 용량 줄이기, 공공기관 HWP 완벽 변환, 사내 기밀 보안 수칙부터 스마트폰 서류 스캔까지, 전문가가 알려주는 실전 PDF 노하우를 확인하세요.",
  guides_read_more: "가이드 전문 읽기",
  guides_bottom_cta_title: "이론을 배웠다면, 지금 바로 실전에서 써보세요!",
  guides_bottom_cta_desc: "pdfpick는 20여 가지의 고성능 PDF 유틸리티를 100% 무료 & 서버 전송 없이 제공합니다.",
  guides_bottom_cta_btn: "모든 PDF 도구 사용하기",
  guides_read_time_label: "읽는 시간",
  guides_published_at_label: "발행일",
  guides_editorial_team: "pdfpick 기술 에디토리얼 팀",
  guides_editorial_role: "웹 보안 및 문서 엔지니어링 리서치",
  guides_apply_title: "지금 바로 본문 가이드 내용 적용해보기",
  guides_apply_desc: "100% 무료, 로그인 없이 브라우저에서 바로 처리할 수 있습니다.",
  guides_related_title: "함께 읽으면 좋은 추천 가이드",
  guides_back_to_list: "전체 가이드 목록으로 돌아가기",
  guides_view_detail: "자세히 보기",
  guides_faq_title: "관련 자주 묻는 질문 (FAQ)",
  guides_faq_desc: "본 가이드 주제와 관련하여 실무에서 가장 많이 묻는 질문들입니다.",
  guides_breadcrumb_home: "홈",
  guides_breadcrumb_main: "가이드 & 꿀팁",

  // PDF Editor UI Strings
  edit_prev_page: "이전",
  edit_next_page: "다음",
  edit_rotate_ccw: "좌 90°",
  edit_rotate_ccw_tip: "현재 페이지 90° 좌회전 (↺)",
  edit_rotate_cw: "우 90°",
  edit_rotate_cw_tip: "현재 페이지 90° 우회전 (↻)",
  edit_rotate_180: "180° 반전",
  edit_rotate_180_tip: "현재 페이지 180° 상하 반전 (↕ 뒤집기)",
  edit_rotate_all: "전체 90°",
  edit_rotate_all_tip: "문서 내 모든 페이지 일괄 90° 회전",
  edit_rotated_badge: "회전됨",
  edit_undo: "실행 취소 (Undo)",
  edit_clear_page: "현재 페이지 편집 전체 삭제",
  edit_fit_width: "너비 맞춤",
  edit_fit_width_tip: "문서 너비를 화면에 맞춤 (가로 스크롤 없이 선명하게 보기)",
  edit_fit_page: "한눈에 보기",
  edit_fit_page_tip: "문서 전체를 한눈에 볼 수 있도록 화면 크기에 맞춤",
  edit_zoom_out: "축소",
  edit_zoom_in: "확대",
  edit_click_to_modify: "클릭하여 수정",
  edit_tip_modify: "텍스트 수정",
  edit_whiteout: "화이트아웃",
  edit_rect_box: "테두리 상자",
  edit_start_point: "시작점 📍",
  edit_end_point: "끝점 🏁",
  edit_delete: "삭제",
  edit_stamp_image: "스탬프 / 이미지",
  edit_text_item: "텍스트",
  edit_memory_safe_notice: "100% 브라우저 메모리 안에서 안전하게 실시간 처리됩니다.",
  edit_canvas_interaction_hint: "클릭하여 요소 선택 / 모서리 드래그하여 크기 조절",
  edit_editing_page: "페이지 편집 중",
  edit_other_file: "다른 파일",
  edit_finish_download: "편집 완료 & 다운로드",
  edit_exporting: "PDF 변환 및 내보내는 중...",
  edit_tools_title: "편집 도구",
  edit_all_7_tools: "전체 7종",
  edit_tool_select: "선택 / 이동",
  edit_tool_select_tip: "선택 / 이동",
  edit_tool_edit_text: "글자 수정",
  edit_tool_edit_text_tip: "기존 텍스트 수정",
  edit_tool_add_text: "새 텍스트",
  edit_tool_add_text_tip: "새 텍스트 추가",
  edit_tool_rect: "테두리 상자",
  edit_tool_rect_tip: "테두리 상자 그리기",
  edit_tool_pen: "서명 / 펜",
  edit_tool_pen_tip: "서명 / 펜 드로잉",
  edit_tool_whiteout: "화이트아웃",
  edit_tool_whiteout_tip: "화이트아웃 (가리기)",
  edit_tool_highlighter: "형광펜 강조",
  edit_tool_highlighter_tip: "형광펜",
  edit_badge_popular: "인기",
  edit_tool_selected: "도구 선택됨",
  edit_tool_settings_title: "도구 세부 설정",
  edit_delete_selected: "선택 삭제",
  edit_detected_count: "개 텍스트 감지됨",
  edit_detected_guide: "PDF 화면의 파란색 점선 상자를 클릭하면 해당 문장을 바로 원하는 내용으로 수정할 수 있습니다.",
  edit_font_color: "글자 색상",
  edit_font_size_style: "글자 크기 & 스타일",
  edit_bold: "굵게",
  edit_border_color: "테두리 색상",
  edit_border_width: "선 두께",
  edit_rect_guide: "마우스로 드래그하여 상자를 그리고 모서리를 잡아 크기를 조절하세요.",
  edit_whiteout_guide: "가리고 싶은 영역(주민번호, 계좌, 오탈자)을 드래그하면 하얗게 깔끔하게 덮어씌웁니다.",
  edit_pen_color: "펜 색상",
  edit_pen_width: "선 굵기",
  edit_highlighter_color: "형광펜 색상",
  edit_color_yellow: "노랑",
  edit_color_green: "초록",
  edit_color_pink: "핑크",
  edit_color_cyan: "하늘",
  edit_select_guide_title: "선택 및 위치 이동 안내",
  edit_select_guide_desc: "문서 위의 텍스트나 도형, 스탬프를 마우스로 클릭하면 이동하거나 모서리를 잡아 크기를 조절할 수 있습니다.",
  edit_stamps_title: "도장 & 서명 스탬프",
  edit_upload_stamp: "+ 내 도장 / 서명 이미지 파일 넣기",
  edit_upload_stamp_tip: "내 도장 이미지(PNG) 또는 서명 파일 삽입",
  stamp_approved: "✅ 승인",
  stamp_confidential: "🔒 대외비",
  stamp_signed: "✍ 서명완료",
  stamp_rejected: "❌ 반려",
  stamp_original: "📋 원본대조필",
  edit_error_load: "PDF 문서를 불러오는 중 오류가 발생했습니다.",
  edit_confirm_clear: "현재 페이지의 모든 편집 내용(그리기, 텍스트, 도형)을 삭제하시겠습니까?",
  edit_error_save: "PDF 저장 중 오류가 발생했습니다. 다시 시도해 주세요.",
  edit_prompt_text: "텍스트를 입력하세요",
  edit_processing_overlay_msg: "편집된 PDF 문서 생성 중... 고해상도 벡터 레이어 및 수정 사항을 취합하여 PDF로 저장하고 있습니다.",
  step_select_edit_pdf: "편집할 PDF 파일 선택 또는 드래그",
  badge_local_edit: "100% 브라우저 로컬 편집",
  edit_mascot_title: "PDF에 손글씨 서명, 도장, 텍스트 추가, 개인정보 가리기가 모두 무료! 🐾",
  edit_mascot_desc: "서버에 단 1바이트도 전송되지 않아 기업 기밀 서류 및 개인정보도 안심하고 안전하게 편집할 수 있습니다.",
  edit_mascot_hint: "100% 안전한 브라우저 자체 로컬 암호화/편집 기술 적용",
  file_uploaded_success: "파일이 안전하게 성공적으로 등록되었습니다!",
  file_local_loaded: "100% 로컬 로드 완료",
  btn_change_file: "다른 파일로 변경",
  files_other_count: "외 {count}개",
  pages_total_count: "총 {count}페이지",
  label_size: "크기",
  isolated_memory: "서버 전송 없음 (브라우저 메모리 격리)",
  mascot_confirmed: "래서팬더 확인 완료! 🐾",
  bubble_fast_processing: "초고속으로 문서를 다듬고 있어요! 🐾",
  percent_complete: "완료",
  howto_tutorial_badge: "간편 튜토리얼",
  howto_how_to_use: "은 어떻게 사용하나요?",
  howto_easy_3steps: "복잡한 소프트웨어 설치 없이 몇 단계만 거치면 작업이 완료됩니다.",
  edit_howto_step1_title: "PDF 파일 업로드",
  edit_howto_step1_desc: "편집하고자 하는 PDF 문서를 상단 업로드 영역에 드래그하거나 선택하여 불러옵니다.",
  edit_howto_step2_title: "기존 텍스트 수정 및 도구 선택",
  edit_howto_step2_desc: "'기존 텍스트 수정'으로 PDF 속 글자를 직접 바꾸거나, 텍스트 추가, 테두리 상자, 서명, 화이트아웃 도구를 선택합니다.",
  edit_howto_step3_title: "자유로운 위치 이동 및 상자 크기 조절",
  edit_howto_step3_desc: "추가한 상자나 텍스트의 모서리 핸들을 잡고 드래그하여 시작점과 끝점 좌표, 크기와 위치를 자유롭게 조절합니다.",
  edit_howto_step4_title: "편집 완료 & PDF 즉시 다운로드",
  edit_howto_step4_desc: "우측 상단의 다운로드 버튼을 누르면 모든 수정사항이 반영된 완성형 PDF가 내 컴퓨터/스마트폰에 즉시 저장됩니다.",
  edit_faq_q1: "PDF 속 기존 글자나 오탈자를 직접 수정할 수 있나요?",
  edit_faq_a1: "네! 상단 메뉴에서 [기존 텍스트 수정]을 클릭하면 PDF 내부의 모든 텍스트 블록이 자동으로 감지됩니다. 수정하고 싶은 글자를 클릭하면 즉시 입력창이 활성화되어 오탈자 수정, 날짜/이름/금액 변경 등을 손쉽게 수행하실 수 있습니다.",
  edit_faq_q2: "테두리 상자의 크기 조절과 시작/끝점 확인은 어떻게 하나요?",
  edit_faq_a2: "도구함의 [테두리 상자]를 선택한 뒤 페이지 위를 드래그하여 상자를 생성하면, 상자의 좌측 상단(시작점 📍)과 우측 하단(끝점 🏁)에 핸들이 표시됩니다. 4개의 모서리 핸들을 드래그하면 원하는 크기로 정밀하게 리사이징할 수 있으며, 가운데를 잡고 원하는 위치로 자유롭게 이동시킬 수 있습니다.",
  edit_faq_q3: "PDF를 처음 올렸을 때 전체 화면에 맞게 보이게 할 수 있나요?",
  edit_faq_a3: "네! PDF를 업로드하면 자동으로 화면 너비에 맞춘 최적 크기(Fit-To-Width)로 첫 페이지가 즉시 선명하게 렌더링됩니다. 상단 도구 모음의 [너비 맞춤] 또는 [한눈에 보기] 버튼을 통해 언제든 원하는 배율로 화면을 맞추실 수 있습니다.",
  edit_faq_q4: "편집한 내용이 파일에 영구적으로 안전하게 반영되나요?",
  edit_faq_a4: "네, 고해상도 벡터 렌더링 엔진을 통해 텍스트, 서명, 도형, 화이트아웃이 기존 PDF 페이지와 결합되어 어도비 아크로뱃, 크롬 브라우저, 스마트폰 등 어디서나 깨짐 없이 선명하게 출력됩니다.",
  // DeepGuide UI Strings
  deep_guide_badge: "실무 전문가 활용 팁 & 가이드",
  deep_guide_read_article: "관련 심층 아티클 읽기",
  deep_guide_knowhow_suffix: "200% 활용 실무 노하우",
  deep_guide_security_title: "100% 클라이언트 로컬 메모리 처리 기술 보증",
} as const;

export const translations = {
  ko: koDict,
};

const localeLoaders: Record<Exclude<Language, "ko">, () => Promise<{ default: Record<string, string> }>> = {
  en: () => import("./i18n-locales/en"),
  ja: () => import("./i18n-locales/ja"),
  zh: () => import("./i18n-locales/zh"),
  "zh-TW": () => import("./i18n-locales/zh-TW"),
  es: () => import("./i18n-locales/es"),
  fr: () => import("./i18n-locales/fr"),
  de: () => import("./i18n-locales/de"),
  it: () => import("./i18n-locales/it"),
  pt: () => import("./i18n-locales/pt"),
  ru: () => import("./i18n-locales/ru"),
  vi: () => import("./i18n-locales/vi"),
  th: () => import("./i18n-locales/th"),
  id: () => import("./i18n-locales/id"),
  hi: () => import("./i18n-locales/hi"),
  ar: () => import("./i18n-locales/ar"),
  tr: () => import("./i18n-locales/tr"),
  nl: () => import("./i18n-locales/nl"),
};

const loadedDictCache: Partial<Record<Language, Record<string, string>>> = {
  ko: koDict,
};

async function loadLocaleDict(target: Language): Promise<Record<string, string>> {
  if (loadedDictCache[target]) return loadedDictCache[target]!;
  if (target === "ko") return koDict;
  try {
    const mod = await localeLoaders[target]();
    loadedDictCache[target] = mod.default;
    return mod.default;
  } catch {
    return koDict;
  }
}

interface LanguageContextType {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: keyof typeof translations.ko) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "ko",
  setLang: () => {},
  t: (key) => translations.ko[key] || (key as string),
});

const SUPPORTED_CODES = LANGUAGES.map((l) => l.code);

export const getResolvedInitialLang = (): Language => {
  if (typeof window === "undefined") return "ko";
  try {
    if ((window as any).__INITIAL_LANG__ && (SUPPORTED_CODES as string[]).includes((window as any).__INITIAL_LANG__)) {
      return (window as any).__INITIAL_LANG__;
    }
    if (window.location.search) {
      const urlParams = new URLSearchParams(window.location.search);
      const urlLang = urlParams.get("lang") as Language;
      if (urlLang && (SUPPORTED_CODES as string[]).includes(urlLang)) {
        return urlLang;
      }
    }
    const saved = (localStorage.getItem("pdfpick_manual_lang") || localStorage.getItem("pdfpick_lang") || localStorage.getItem("mypickpdf_lang")) as Language;
    if (saved && (SUPPORTED_CODES as string[]).includes(saved)) {
      return saved;
    }
    return "ko";
  } catch {
    return "ko";
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>("ko");
  const [activeDict, setActiveDict] = useState<Record<string, string>>(koDict);
  const [enFallback, setEnFallback] = useState<Record<string, string> | null>(null);

  const activateLocale = (target: Language) => {
    setLangState(target);
    if (target === "ko") {
      setActiveDict(koDict);
      return;
    }
    void loadLocaleDict(target).then((dict) => {
      setActiveDict(dict);
    });
    if (target !== "en" && !enFallback) {
      void loadLocaleDict("en").then((enDict) => setEnFallback(enDict));
    }
  };

  useEffect(() => {
    const initial = getResolvedInitialLang();
    if (initial !== "ko") {
      activateLocale(initial);
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = initial;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = (newLang: Language) => {
    activateLocale(newLang);
    localStorage.setItem("pdfpick_manual_lang", newLang);
    localStorage.setItem("pdfpick_lang", newLang);
    if (typeof window !== "undefined") {
      (window as any).__INITIAL_LANG__ = newLang;
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = newLang;
    }
  };

  const t = (key: keyof typeof translations.ko): string => {
    if (activeDict && activeDict[key]) return activeDict[key];
    if (lang !== "ko" && enFallback && enFallback[key]) return enFallback[key];
    return translations.ko[key] || (key as string);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
