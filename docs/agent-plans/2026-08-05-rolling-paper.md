# Gangnam AI Agent 롤링페이퍼

## Goal

로그인 없이 닉네임과 메시지를 남기면 AI가 핵심 단어 하나를 고르고 이미지를 생성해 우표처럼 붙여 주는 공개 롤링페이퍼를 내일까지 배포한다.

## Non-goals

- 참여자 계정·로그인
- 범용 롤링페이퍼 생성 서비스
- 복잡한 관리자 화면과 승인 흐름
- 실시간 협업 편집

## Current Context

- 저장소는 초기 커밋 외에 코드가 없다.
- React + Vite 프런트엔드와 Cloudflare Worker API를 한 프로젝트로 구성한다.
- D1에 메시지와 생성 이미지를 저장하고 Workers AI를 사용한다.
- R2가 계정에서 비활성화되어 행사 규모에 적합한 D1 base64 저장으로 전환했다.
- 공개 작성물은 기본 검증과 IP·방문자 ID 해시 기반 속도 제한 후 즉시 노출한다.

## Plan

- [x] Cloudflare React 템플릿과 디자인 토큰을 구성한다.
- [x] D1 스키마와 메시지 조회·작성 API를 구현한다.
- [x] 핵심 단어 추출, FLUX 이미지 생성, 전경 분리 투명 PNG, 실패 시 SVG 스티커 대체를 구현한다.
- [x] 추억 팩·종이 콜라주·우표 부착 감성의 반응형 화면과 작성 흐름을 구현한다.
- [x] Cloudflare D1 리소스를 만들고 마이그레이션한 뒤 Worker를 배포한다.

## Validation

- [x] formatter/lint
- [x] TypeScript typecheck
- [x] production build
- [x] API 조회·작성·이미지 응답 확인
- [x] 모바일·데스크톱 화면 확인
- [x] 생성 실패 대체 경로 단위 테스트

## Risks / Rollback

- AI 생성 지연·실패: 시간 제한과 SVG 대체 우표를 사용한다.
- 공개 입력 악용: 길이 제한, 동일 IP 속도 제한, 프롬프트 안전 제약을 적용한다.
- 내일 일정: 핵심 작성·조회 경로를 우선하고 장식 기능은 그 뒤에 검증한다.
- 롤백: Worker 이전 배포 버전과 D1 Time Travel을 사용한다.

## Open Questions

- 받는 대상은 강사님 한 분이 아니라 강사님과 함께한 우리 모두로 확정했다.
