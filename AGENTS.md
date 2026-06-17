# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 개발 명령어

```bash
bun install          # 의존성 설치
bun run dev          # API 서버 + 프론트엔드 동시 실행 (개발)
bun run server       # API 서버만 실행 (포트 3002)
bun run build        # 프로덕션 빌드
bun run lint         # ESLint 실행
```

개발 시 `bun run dev`가 concurrently로 두 프로세스를 동시에 기동한다:
- Vite 프론트엔드: `http://localhost:5173`
- Bun API 서버: `http://localhost:3002`

## 아키텍처 개요

**프론트엔드 → Vite 프록시 → Bun API 서버 → AI Provider(Anthropic / Google)**

Vite의 `/api/*` 프록시(`vite.config.ts`)가 프론트엔드 요청을 Bun 서버로 중계한다. 브라우저에서 AI API를 직접 호출하지 않아 API 키가 노출되지 않는다.

### API 서버 (`server/index.ts`)

엔드포인트 두 개:
- `GET /api/config` — `.env.local`에 API 키가 있는지 여부를 클라이언트에 알림
- `POST /api/generate` — `{ prompt, apiKey?, provider }` 를 받아 AI 코드를 반환

API 키 우선순위: 클라이언트 전달 값 → 서버 환경변수(`ANTHROPIC_API_KEY` / `GOOGLE_API_KEY`).

AI 응답에서 마크다운 코드 펜스를 제거(`stripCodeFences`)하고, `render()` 호출이 없으면 자동 추가(`ensureRenderCall`)한다.

현재 모델:
- Anthropic: `claude-haiku-4-5-20251001`
- Google: `gemini-2.5-flash`

### 프론트엔드 상태 관리

`useComponentGenerator` 훅이 유일한 상태 소스다. `components` 배열을 메모리에 보관하며 새 컴포넌트는 맨 앞에 추가된다.

### 실시간 미리보기 (`LivePreview.tsx`)

`react-live`의 `noInline` 모드를 사용한다. 이 모드에서는 생성된 코드가 반드시 `render(<ComponentName />)`으로 끝나야 한다. 서버의 `ensureRenderCall`이 이를 보장한다.

## 생성되는 컴포넌트 제약사항

AI가 생성하는 컴포넌트 코드에는 고정된 제약이 있다 (`SYSTEM_PROMPT`):
- **TypeScript 문법 금지** — 순수 JavaScript만 허용
- **import 문 금지** — React는 전역(`React.useState` 등)으로 사용
- **CSS import/모듈 금지** — 인라인 스타일만 사용
- **마지막 줄은 반드시** `render(<ComponentName />)` 으로 끝나야 함

이 제약을 변경하면 `LivePreview`의 렌더링 방식도 함께 수정해야 한다.

## 환경변수

`.env.local` 파일(`.gitignore`로 제외됨):
```
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=AIza...
```

두 키 모두 선택사항이며, 없으면 사용자가 UI에서 직접 입력한다.
