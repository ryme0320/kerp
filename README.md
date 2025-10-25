# YouTube Analytics Platform

유튜브 채널의 통계, 성장 추이, 인기 비디오, 댓글 분석, 태그 분석 등 다양한 분석 기능을 제공하는 웹 애플리케이션입니다.

## 주요 기능

### 1. 채널 검색 및 통계
- 채널 이름으로 검색
- 구독자, 총 조회수, 비디오 수 등 상세 통계
- 채널 개설일 및 기본 정보

### 2. 성장 추이 분석
- 월별 업로드 추이 차트
- 조회수 분포 분석
- 평균 조회수 및 좋아요 수 통계

### 3. 인기 비디오 분석
- 조회수 기준 Top 10 비디오
- 최근 업로드된 비디오 목록
- 비디오별 통계 (조회수, 좋아요, 댓글 수)

### 4. 댓글 분석
- 비디오별 댓글 조회
- 좋아요가 많은 댓글 우선 표시
- 댓글 작성자 및 작성 시간 정보

### 5. 태그/키워드 분석
- 자주 사용되는 태그 분석
- 태그별 평균 조회수 및 좋아요 통계
- 태그 사용 빈도 차트

### 6. 경쟁 채널 비교
- 최대 5개 채널 동시 비교
- 구독자, 조회수, 비디오 수 비교
- 레이더 차트를 통한 종합 성능 비교
- 채널별 인사이트 제공

## 기술 스택

- **프론트엔드**: Next.js 15, React 18, TypeScript
- **스타일링**: Tailwind CSS
- **차트**: Recharts
- **API**: YouTube Data API v3
- **HTTP 클라이언트**: Axios
- **날짜 처리**: date-fns

## 시작하기

### 1. 사전 요구사항

- Node.js 18+ 설치
- npm 또는 yarn 패키지 매니저
- YouTube Data API v3 키

### 2. YouTube API 키 발급

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. "API 및 서비스" > "라이브러리" 메뉴로 이동
4. "YouTube Data API v3" 검색 및 활성화
5. "사용자 인증 정보" > "사용자 인증 정보 만들기" > "API 키" 선택
6. 생성된 API 키 복사

### 3. 설치 및 설정

```bash
# 저장소 클론
git clone <repository-url>
cd youtube-analytics

# 패키지 설치
npm install

# 환경 변수 설정
cp .env.example .env

# .env 파일을 열고 YouTube API 키를 입력하세요
# YOUTUBE_API_KEY=your_api_key_here
```

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 애플리케이션을 확인하세요.

### 5. 프로덕션 빌드

```bash
# 빌드
npm run build

# 프로덕션 서버 실행
npm start
```

## 프로젝트 구조

```
youtube-analytics/
├── app/                          # Next.js App Router
│   ├── api/                      # API 라우트
│   │   └── youtube/
│   │       ├── channel/          # 채널 검색 및 정보 API
│   │       ├── videos/           # 비디오 목록 API
│   │       ├── comments/         # 댓글 API
│   │       └── compare/          # 채널 비교 API
│   ├── channel/[channelId]/      # 채널 상세 페이지
│   ├── compare/                  # 채널 비교 페이지
│   ├── layout.tsx                # 메인 레이아웃
│   ├── page.tsx                  # 홈페이지
│   └── globals.css               # 글로벌 스타일
├── components/                   # 재사용 가능한 컴포넌트
├── lib/                          # 유틸리티 함수
│   ├── youtube.ts                # YouTube API 클라이언트
│   └── types.ts                  # TypeScript 타입 정의
├── public/                       # 정적 파일
├── .env.example                  # 환경 변수 예제
├── next.config.mjs               # Next.js 설정
├── tailwind.config.ts            # Tailwind CSS 설정
├── tsconfig.json                 # TypeScript 설정
└── package.json                  # 프로젝트 의존성
```

## 사용 방법

### 채널 분석

1. 홈페이지에서 분석하고 싶은 유튜브 채널 이름을 입력하세요
2. 검색 결과에서 원하는 채널을 선택하세요
3. 채널 통계, 비디오 분석, 댓글 분석, 태그 분석 탭을 통해 다양한 정보를 확인하세요

### 채널 비교

1. 상단 메뉴에서 "채널 비교"를 클릭하세요
2. 비교하고 싶은 채널들을 추가하세요 (최대 5개)
3. 구독자, 조회수, 비디오 수 등의 통계를 시각적으로 비교하세요
4. 레이더 차트를 통해 종합 성능을 확인하세요

## API 제한사항

YouTube Data API v3에는 일일 할당량이 있습니다:
- 무료 할당량: 하루 10,000 유닛
- 채널 조회: 1 유닛
- 비디오 목록: 1 유닛
- 댓글 조회: 1 유닛

할당량 초과 시 다음 날까지 기다려야 하므로, API 호출을 효율적으로 사용하세요.

## 배포

### Vercel 배포

1. [Vercel](https://vercel.com)에 가입
2. GitHub 저장소 연결
3. 환경 변수에 `YOUTUBE_API_KEY` 추가
4. 배포 버튼 클릭

### 다른 플랫폼

Next.js는 다양한 플랫폼에 배포할 수 있습니다:
- Netlify
- AWS Amplify
- Google Cloud Run
- Docker

자세한 내용은 [Next.js 배포 문서](https://nextjs.org/docs/deployment)를 참조하세요.

## 기여

버그 리포트, 기능 제안, 풀 리퀘스트를 환영합니다!

## 라이선스

이 프로젝트는 MIT 라이선스를 따릅니다.

## 주의사항

- 이 애플리케이션은 YouTube Data API v3를 사용합니다
- API 키는 절대 공개 저장소에 커밋하지 마세요
- YouTube의 서비스 약관을 준수하세요
- API 할당량 제한에 주의하세요

## 문제 해결

### API 키 오류
```
Error: YouTube API key is not configured
```
- `.env` 파일이 존재하는지 확인하세요
- `YOUTUBE_API_KEY` 변수가 올바르게 설정되어 있는지 확인하세요

### 할당량 초과
```
Error: quotaExceeded
```
- YouTube API 할당량을 초과했습니다
- 다음 날까지 기다리거나, Google Cloud Console에서 할당량을 늘려야 합니다

### CORS 오류
- API 라우트는 서버 사이드에서 실행되므로 CORS 문제가 발생하지 않아야 합니다
- 문제가 지속되면 Next.js 개발 서버를 재시작하세요

## 개발자

YouTube Analytics Platform - 유튜브 채널 분석 및 비교 도구
