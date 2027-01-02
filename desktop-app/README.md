# PDFPick Desktop (Windows 오프라인 보안 영구판) 빌드 & 키 발급 가이드

이 폴더는 `pdfpick.kr` 웹 엔진을 **인터넷 0% 완전 차단(Air-Gapped) Windows 설치형(.exe) 및 포터블(.exe)** 앱으로 패키징하기 위한 Electron 프로젝트입니다.

## 1. 보안 비밀키 변경 (최초 1회 필수)
`desktop-app/license.js` 상단의 `LICENSE_SECRET` 문자열을 본인만의 32자 이상 랜덤 문자열로 변경하세요. (또는 빌드 및 키 발급 시 `PDFPICK_LICENSE_SECRET` 환경변수 지정)

## 2. Windows `.exe` 설치파일 빌드 방법 (Node.js 20 LTS 설치 PC에서)
1. 루트(`mypickpdf`)에서 정적 오프라인 번들을 생성합니다.
   - `next.config.mjs`에 임시로 `output: "export"` 옵션을 켜거나 전용 빌드 스크립트로 `out/` 폴더를 생성한 뒤 `desktop-app/web-dist/`로 복사합니다.
   - 참고: 완전 오프라인 버전에서는 서버 API(`/api/*`) 없이 브라우저 WASM/JS로 동작하는 30+ PDF·HWP·이미지·동영상 도구가 100% 로컬 실행됩니다.
2. `desktop-app` 폴더에서 패키지 설치 및 Windows 빌드 실행:
   ```powershell
   cd desktop-app
   npm install
   npm run build:win
   ```
3. `desktop-app/dist-installers/` 폴더에 아래 2개 파일이 생성됩니다:
   - `PDFPick-Desktop-1.0.0-nsis.exe` (일반 설치형)
   - `PDFPick-Desktop-1.0.0-portable.exe` (무설치 포터블형 — USB·망분리 PC용)

## 3. 구매자용 오프라인 라이선스 키 발급 (스마트스토어 / 크몽 / B2B)
```powershell
# 개인 영구판 (₩39,000) 1개 발급
node generate-key.js --tier PRO1 --count 1 --buyer "홍길동"

# 5PC 팀 패키지 (₩149,000) 5개 발급
node generate-key.js --tier TEAM --count 5 --buyer "OO세무회계"

# 발급된 키 검증 테스트
node generate-key.js --verify PDFP-PRO1-XXXX-XXXX-XXXX-XXXX
```
