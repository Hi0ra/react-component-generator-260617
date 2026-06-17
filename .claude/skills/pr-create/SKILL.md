---
name: pr-create
description: |
  PR(풀 리퀘스트) 생성을 자동화하는 스킬.
  사용자가 "PR 만들어줘", "PR 올려줘", "풀리퀘 생성해줘", "PR 열어줘", "PR 제출해줘", "PR 올리자",
  "pull request 만들어", "PR 날려줘" 등의 말을 하면 반드시 이 스킬을 사용해야 한다.
  git diff를 분석해 한국어 제목·본문 초안을 작성하고, 사용자 확인 후 gh pr create를 실행한다.
  단순히 "PR"이라는 단어만 등장해도 이 스킬을 활성화하는 것을 고려하라.
context: fork
allowed-tools: Read, Glob, Grep, Bash
---

## 목적

현재 브랜치의 변경사항을 분석해 PR 제목과 한국어 본문 초안을 작성하고, 사용자 확인 후 `gh pr create`로 PR을 생성한다.

---

## 절차

### 0단계: 사전 점검

```bash
gh auth status
```

`gh`가 인증되지 않았으면 `gh auth login`을 안내하고 중단한다.

```bash
git branch --show-current
```

현재 브랜치가 `main` 또는 `master`이면 PR 생성을 중단하고 feature 브랜치를 먼저 만들라고 안내한다.

### 1단계: 브랜치 상태 파악

```bash
git status
git log --oneline -10
git branch -vv
```

**base 브랜치 결정 우선순위:**
1. remote tracking 브랜치가 설정된 경우 → 그 upstream의 base
2. `main` 브랜치가 존재하는 경우 → `main`
3. `master` 브랜치가 존재하는 경우 → `master`

현재 브랜치에 push되지 않은 커밋이 있으면 PR 생성 전에 `git push`(또는 `git push -u origin <브랜치명>`)를 먼저 실행한다.

### 2단계: 변경사항 분석

```bash
git log <base>...HEAD --oneline
git diff <base>...HEAD --stat
git diff <base>...HEAD
```

다음을 파악한다:
- 어떤 파일이 바뀌었는가
- 핵심 변경 목적 (feat / fix / refactor / chore / docs / style / test)
- 사용자에게 실질적으로 영향을 주는 변경인가

### 3단계: PR 초안 작성

**제목 형식:** `<타입>: <한국어 요약>` (70자 미만)

타입 선택 기준:
- 새 기능 추가 → `feat`
- 버그 수정 → `fix`
- 코드 정리/리팩터링 → `refactor`
- 설정/빌드/의존성 → `chore`
- 문서 수정 → `docs`
- 스타일(포매팅) → `style`
- 테스트 → `test`

**본문 형식:**

```
## 변경 사항
- (변경된 내용을 bullet로 작성, 사용자 관점에서 의미 있는 것 위주)

## 테스트 방법
- (어떻게 동작을 확인할 수 있는지 간결하게)

## 관련 이슈
- (연관 이슈가 없으면 이 섹션 전체를 생략)
```

규칙:
- 모든 텍스트는 한국어로 작성
- "변경 사항"은 diff에서 실제로 읽힌 내용만 작성, 추측 금지
- "테스트 방법"은 실행 명령어나 확인 절차를 구체적으로 작성

초안을 사용자에게 아래 형식으로 보여준다:

```
다음과 같이 PR을 생성하겠습니다:

제목: feat: 반응형 미리보기 뷰포트 전환 기능 추가

본문:
---
## 변경 사항
- LivePreview에 모바일(375px) / 태블릿(768px) / 데스크탑 뷰포트 전환 버튼 추가
- 선택된 뷰포트에 따라 미리보기 컨테이너 너비를 제한하는 preview-viewport 래퍼 추가

## 테스트 방법
- bun run dev 실행 후 컴포넌트 생성
- 미리보기 패널 상단의 모바일 / 태블릿 / 데스크탑 버튼을 클릭해 크기 변환 확인
---

base 브랜치: main → 현재 브랜치: feat/responsive-preview

진행할까요?
```

사용자가 수정을 요청하면 반영한 뒤 재확인한다.

### 4단계: PR 생성

사용자가 승인하면 실행한다:

```bash
gh pr create --title "<제목>" --body "$(cat <<'EOF'
<본문>
EOF
)"
```

PR URL을 출력하여 사용자가 바로 확인할 수 있게 한다.

생성 후 `gh pr view --web` 실행 여부를 사용자에게 물어본다.

---

## 주의사항

- draft PR을 원하면 `--draft` 플래그를 추가한다. 사용자가 "draft", "초안", "임시"라고 언급하면 자동으로 `--draft`를 붙인다.
- 리뷰어 지정이 필요하면 `--reviewer <username>` 플래그를 추가한다.
- 스테이징되지 않은 변경사항이 남아있으면 PR 생성 전에 사용자에게 알린다. 해당 변경사항을 PR에 포함할지 확인 후 필요하면 커밋한다.
- `gh pr create` 실패 시 에러 메시지를 그대로 보여주고 원인을 설명한다.
