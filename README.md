# Gangnam AI Agent Rolling Paper

Gangnam AI Agent Bootcamp의 마지막 날, 강사님과 함께한 우리 모두에게 공개 롤링페이퍼를 선물하기 위한 웹앱입니다.

닉네임과 메시지를 남기면 Workers AI가 핵심 한국어 표현 하나를 고르고, 그 의미를 시각화한 투명 스티커를 편지 옆에 붙입니다. 감정과 행동은 플랫폼 이모지를 복사하지 않은 손그림 노란 얼굴·손 아이콘으로, 나머지는 의미가 명확한 손그림 사물 아이콘으로 만들며 실사 인물은 사용하지 않습니다. 생성에 실패하면 의미에 맞는 이모지 SVG 스티커를 대신 사용합니다.

## 공개 주소

- https://gangnam-ai-rolling-paper.doyoonleee.workers.dev

## 구성

- React 19 + Vite
- Cloudflare Workers API
- Cloudflare D1: 메시지와 생성 이미지(base64) 저장
- Cloudflare Images: 전경 분리와 투명 PNG 변환 (로컬 개발에서도 원격 바인딩 사용)
- Workers AI
  - `@cf/meta/llama-3.3-70b-instruct-fp8-fast`: 키워드와 시각 소재 추출
  - `@cf/black-forest-labs/flux-1-schnell`: 손그림 스타일의 사물·감정 스티커 생성
- 생성 실패 시 의미 기반 이모지 SVG 스티커 자동 대체

R2가 활성화되지 않은 계정에서도 바로 운영할 수 있도록 행사 규모에 맞춰 이미지를 D1에 함께 저장합니다.

## 로컬 실행

```zsh
pnpm install
pnpm cf-typegen
npx wrangler d1 migrations apply gangnam-ai-rolling-paper-db --local
pnpm dev
```

Workers AI 바인딩은 로컬 개발 중에도 원격 AI를 호출하므로 사용량이 발생할 수 있습니다.

## 검증과 배포

```zsh
pnpm check
npx wrangler d1 migrations apply gangnam-ai-rolling-paper-db --remote
pnpm run deploy
```

## 운영 메모

- 작성물은 로그인 없이 즉시 공개됩니다.
- 브라우저 방문자 ID와 IP의 해시 조합으로 15초 작성 간격을 적용합니다.
- 닉네임은 24자, 메시지는 360자로 제한합니다.
- 긴급 삭제는 Cloudflare D1 콘솔에서 `notes` 행을 삭제하거나 Wrangler로 실행할 수 있습니다.

```zsh
npx wrangler d1 execute gangnam-ai-rolling-paper-db --remote \
  --command "DELETE FROM notes WHERE id = '<NOTE_ID>';"
```
