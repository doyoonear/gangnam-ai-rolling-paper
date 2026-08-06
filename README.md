# Gangnam AI Agent Rolling Paper

Gangnam AI Agent Bootcamp의 마지막 날, 강사님과 함께한 우리 모두에게 공개 롤링페이퍼를 선물하기 위한 웹앱입니다.

닉네임과 메시지를 남기면 Workers AI가 핵심 한국어 표현을 고르고, 그 의미를 시각화한 투명 스티커를 편지 옆에 붙입니다. 감정과 행동은 플랫폼 이모지를 복사하지 않은 손그림 노란 얼굴·손 아이콘으로, 나머지는 의미가 명확한 손그림 사물 아이콘으로 만듭니다. 실사 인물은 사용하지 않으며, 이미지 생성에 실패하면 의미에 맞는 이모지 SVG 스티커를 대신 사용합니다.

## 공개 주소

- 서비스: https://gangnam-ai-rolling-paper.doyoonleee.workers.dev/
- 저장소: https://github.com/doyoonear/gangnam-ai-rolling-paper

## 구성

- React 19 + Vite
- Cloudflare Workers + Hono API
- Cloudflare D1: 메시지와 생성 이미지(base64) 저장
- Cloudflare Images: 전경 분리와 투명 PNG 변환
- Workers AI
  - `@cf/meta/llama-3.3-70b-instruct-fp8-fast`: 키워드와 시각 소재 추출
  - `@cf/black-forest-labs/flux-1-schnell`: 손그림 스타일의 사물·감정 스티커 생성
- 생성 실패 시 의미 기반 이모지 SVG 스티커 자동 대체

R2가 활성화되지 않은 계정에서도 운영할 수 있도록 행사 규모에 맞춰 이미지를 D1에 함께 저장합니다. 이미지가 많아지는 일반 서비스라면 D1 대신 R2 같은 객체 스토리지를 사용하는 편이 적합합니다.

## 사전 요구사항

- Git
- Node.js 22 이상
- pnpm
- Cloudflare 계정
- 계정에서 사용 가능한 Workers, Workers AI, D1, Cloudflare Images
- Cloudflare 계정에 로그인할 수 있는 Wrangler CLI

외부 API 키는 필요하지 않습니다. Workers AI와 Images는 Cloudflare 바인딩으로 호출합니다. 다만 계정별 D1 리소스를 연결하기 위해 로컬 `.env`에 `D1_DATABASE_ID`를 설정해야 합니다.

## 저장소 복제와 의존성 설치

```zsh
git clone https://github.com/doyoonear/gangnam-ai-rolling-paper.git
cd gangnam-ai-rolling-paper
corepack enable
pnpm install
```

## 자신의 Cloudflare 계정에 연결하기

### 1. Wrangler 로그인

```zsh
pnpm exec wrangler login
pnpm exec wrangler whoami
```

### 2. D1 데이터베이스 생성

```zsh
pnpm exec wrangler d1 create gangnam-ai-rolling-paper-db
```

### 3. 로컬 `.env` 생성

D1 생성 명령 결과에 표시된 `database_id`로 `.env`를 직접 만듭니다.

```zsh
cat > .env <<'EOF'
D1_DATABASE_ID=<YOUR_D1_DATABASE_ID>
EOF
```

`.env`와 여기에서 생성되는 `wrangler.generated.jsonc`는 Git에서 제외됩니다. 저장소의 `wrangler.jsonc`에는 실제 ID 대신 `__D1_DATABASE_ID__` 자리표시자만 들어 있습니다. `database_id`는 인증 토큰은 아니지만 계정별 리소스 식별자이므로 로컬 설정으로 분리합니다.

개발·빌드·타입 생성·마이그레이션 명령은 먼저 `scripts/generate-wrangler-config.mjs`를 실행해 자리표시자를 `.env` 값으로 바꾼 `wrangler.generated.jsonc`를 만듭니다. 생성 결과는 직접 수정하지 않습니다.

설정 생성만 따로 확인하려면 다음 명령을 실행합니다.

```zsh
pnpm cf:config
```

CI에서는 `.env` 파일 대신 실행 환경의 `D1_DATABASE_ID` 환경변수를 설정해도 됩니다.

설정 생성기는 `.dev.vars`가 없으면 비어 있는 보호 파일을 자동으로 만듭니다. 이는 Cloudflare Vite 플러그인이 구성 전용 `.env` 값을 Worker 런타임 변수로 노출하지 않게 하기 위한 것입니다. 나중에 로컬 Worker 런타임 비밀값이 필요하면 `.dev.vars.example`을 참고해 `.dev.vars`에 별도로 추가합니다. `D1_DATABASE_ID`는 항상 `.env`에만 둡니다.

### 4. Worker 이름 확인

`wrangler.jsonc`의 `name`은 배포 URL에 사용됩니다. 자신의 계정에서 이름이 충돌하면 고유한 이름으로 변경합니다.

```jsonc
{
	"name": "your-unique-rolling-paper-name",
}
```

`AI`, `IMAGES`, `DB` 바인딩 선언은 이미 `wrangler.jsonc`에 포함되어 있습니다. `IMAGES`에는 `remote: true`가 설정되어 있어 로컬 개발에서도 실제 Cloudflare Images를 호출합니다.

## 로컬 실행

먼저 타입을 생성하고 로컬 D1에 테이블을 만듭니다.

```zsh
pnpm cf-typegen
pnpm d1:migrate:local
pnpm dev
```

접속 주소는 다음과 같습니다.

- http://localhost:5555

로컬 실행에서는 로컬 D1을 사용하지만 Workers AI와 Cloudflare Images는 원격 리소스를 호출합니다. 실제 사용량과 비용이 발생할 수 있으며, 계정에서 해당 제품을 사용할 수 없으면 의미 기반 SVG 스티커로 대체될 수 있습니다.

## 테스트와 검증

```zsh
# 단위 테스트
pnpm test

# 코드 검사
pnpm lint
pnpm typecheck

# lint, typecheck, test, build, Wrangler dry-run 전체 실행
pnpm check
```

현재 단위 테스트는 메시지 검증, 키워드·아이콘 선택, 실사 인물 차단, 스티커 생성 프롬프트와 SVG 대체 동작을 확인합니다. `pnpm check`의 `wrangler deploy --dry-run`은 실제 배포를 만들지 않습니다.

## 자신의 Cloudflare 계정에 배포하기

처음 배포하기 전 원격 D1 마이그레이션을 적용합니다.

```zsh
pnpm d1:migrate:remote
pnpm check
pnpm run deploy
```

배포가 끝나면 Wrangler가 `https://<worker-name>.<subdomain>.workers.dev` 형식의 주소를 출력합니다.

## 다른 계정에서 바꿔야 하는 값

| 파일             | 항목                            | 설명                                           |
| ---------------- | ------------------------------- | ---------------------------------------------- |
| `.env`           | `D1_DATABASE_ID`                | 자신의 D1 데이터베이스 ID                      |
| `wrangler.jsonc` | `name`                          | Worker 이름과 기본 배포 URL                    |
| `wrangler.jsonc` | `d1_databases[0].database_name` | D1 생성 시 다른 이름을 사용한 경우 변경        |
| `README.md`      | 공개 주소                       | 자신의 배포 주소를 문서에 표시하려는 경우 변경 |

## 주요 API

| 메서드 | 경로                   | 설명                      |
| ------ | ---------------------- | ------------------------- |
| `GET`  | `/api/notes`           | 공개 메시지 목록 조회     |
| `POST` | `/api/notes`           | 메시지와 AI 스티커 생성   |
| `GET`  | `/api/notes/:id/stamp` | 저장된 스티커 이미지 조회 |

## 운영 메모

- 작성물은 로그인 없이 즉시 공개됩니다.
- 브라우저 방문자 ID와 IP의 해시 조합으로 15초 작성 간격을 적용합니다.
- 닉네임은 24자, 메시지는 360자로 제한합니다.
- D1에 base64 이미지를 저장하므로 대규모·장기 운영에는 적합하지 않습니다.
- 긴급 삭제는 Cloudflare D1 콘솔에서 `notes` 행을 삭제하거나 Wrangler로 실행할 수 있습니다.

```zsh
pnpm cf:config
pnpm exec wrangler d1 execute gangnam-ai-rolling-paper-db --remote \
  --config wrangler.generated.jsonc \
  --command "DELETE FROM notes WHERE id = '<NOTE_ID>';"
```

## 문제 해결

### D1 바인딩 또는 데이터베이스를 찾지 못하는 경우

`.env`의 `D1_DATABASE_ID`가 현재 로그인한 Cloudflare 계정에서 만든 D1 ID인지 확인한 뒤 `pnpm cf:config`를 다시 실행합니다. `wrangler.generated.jsonc`를 직접 수정하지 않습니다.

### 로컬에서 이미지 생성이 실패하는 경우

`pnpm exec wrangler whoami`로 로그인 상태를 확인하고, 해당 계정에서 Workers AI와 Cloudflare Images를 사용할 수 있는지 확인합니다. 생성이나 전경 분리가 실패해도 앱은 SVG 스티커를 저장해 메시지 작성을 완료합니다.

### 개발 서버가 실행되지 않는 경우

개발 서버는 포트 `5555`를 고정해서 사용합니다. 이미 사용 중이면 해당 프로세스를 종료하거나 `vite.config.ts`의 `server.port`를 변경합니다.
