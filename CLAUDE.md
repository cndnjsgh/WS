# WS 프로젝트
적금 비교 + 금융 뉴스 + 게시판 웹 서비스 (Nest.js, TypeORM, PostgreSQL, React, Vite)

## 진행 상황
- 구현 순서와 체크리스트: docs/CHECKLIST.md
- 작업 전에 현재 단계를 확인하고, 끝낸 항목은 [x]로 바꿀 것

## 규칙
- DB는 마이그레이션으로만 변경 (synchronize: false 유지), docs/schema.sql도 함께 갱신
  - 갱신 방법: docker exec ws-postgres pg_dump -U ws_app -d ws --schema-only --no-owner --no-privileges --exclude-table=public.migrations --exclude-table=public.migrations_id_seq > docs/schema.sql
- 응답은 엔티티 대신 응답 DTO로 반환, 요청은 DTO로 검증
  - 모든 요청(본문·쿼리·경로 값)과 응답은 DTO로. 예외는 리다이렉트로 끝나는 API(소셜 로그인 시작·콜백)와 본문 없는 204 응답
  - 위치: 기능 폴더의 dto/ (공통은 src/common/dto/)
  - 이름: 요청 CreatePostDto, ListPostsQuery / 응답 PostDetailDto, PostListItemDto
  - 응답 DTO에 static from(엔티티)를 두고 서비스는 XxxDto.from(...)만 반환, 서비스 메서드에 반환 타입 명시
  - BIGINT id는 string 유지, NUMERIC·COUNT 등 숫자는 DTO에서 Number()로 변환
  - 목록은 PageResponseDto, 생성은 IdResponseDto, :id 경로는 IdParamDto, 오류는 ErrorResponseDto 모양
  - 프론트는 오류 시 err.response.data.message만 읽어서 표시
- 사용자 입력은 SQL에 직접 넣지 말고 $1, $2 파라미터로
- .env는 커밋하지 않음

## 실행
- DB: docker compose up -d (WS 폴더)
- 백엔드: cd backend → npm run start:dev
- 프론트: cd frontend → npm run dev