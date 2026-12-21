# WS

**월 납입액과 기간만 넣으면 은행·저축은행 적금을 세후 만기 수령액 순으로 추천해 주는 서비스**다. 적금 비교, 금융 뉴스, 게시판도 함께 만들었다.

## 주요 기능

| 기능 | 내용 |
| --- | --- |
| 적금 추천 | 적립 방식·금융권·기간·가입 대상·월 납입액으로 걸러서 **세후 수령액 순** 순위. 우대조건 버튼을 누르면 금리와 수령액을 화면에서 바로 다시 계산. 군적금은 비과세로 계산 |
| 적금 비교 | 금융감독원 공시 API에서 은행(1금융권)·저축은행(2금융권) 적금을 매일 오전 6시에 자동 수집. 기간·은행 여러 개 필터, 상세의 기간별 금리와 수령액 계산기, 북마크 |
| 금융 뉴스 | 금융위원회 보도자료를 1시간마다 수집 (제목·요약·원문 링크만 저장, 출처 표시). 좋아요·댓글 |
| 게시판 | 글 CRUD, 검색, 조회수, 좋아요, 댓글, 이번 주 인기글, 이전·다음 글 |
| 회원 | 구글·카카오 소셜 로그인, 한 계정에 여러 소셜 연결·해제, 재인증 후 탈퇴 |
| 마이페이지 | 활동 요약, 내 북마크·글·댓글, 계정 연결, 회원 탈퇴 |
| 관리 | 관리자만 쓰는 적금 동기화·뉴스 수집·좋아요 정합성 검사 API |

## 기술 스택

- **백엔드**: Nest.js, TypeORM, PostgreSQL 16 (Docker), class-validator, @nestjs/schedule, @nestjs/throttler, helmet
- **프론트엔드**: React, Vite, TypeScript, React Router, Tailwind CSS, axios
- **외부 연동**: 금융감독원 금융상품통합비교공시 API, 금융위원회 보도자료 게시판, 구글·카카오 OAuth

## 실행 방법

필요한 것: Node.js 22 이상, Docker Desktop

```bash
# 1. 환경 변수 파일 만들기 (예시를 복사해서 값 채우기)
cp .env.example .env                  # DB_PASSWORD (docker compose가 읽음)
cp backend/.env.example backend/.env  # DB_PASSWORD는 위와 같은 값으로

# 2. DB 실행 (PostgreSQL이 localhost:5433에 뜬다)
docker compose up -d

# 3. 백엔드: 패키지 설치 → 테이블 만들기 → 실행 (http://localhost:3000/api)
cd backend
npm install
npm run migration:run
npm run start:dev

# 4. 프론트엔드: 새 터미널에서 (http://localhost:5173)
cd frontend
npm install
npm run dev
```

`backend/.env`에 넣는 값

| 이름 | 내용 |
| --- | --- |
| `DB_*` | DB 접속 정보 (`DB_PORT=5433`) |
| `JWT_SECRET` | 로그인 토큰 서명용 32자 이상 무작위 문자열 (짧으면 서버가 시작하지 않는다) (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `GOOGLE_*` | Google Cloud 콘솔의 OAuth 클라이언트 (리디렉션 URI: `http://localhost:5173/api/auth/google/callback`) |
| `KAKAO_*` | 카카오 개발자 콘솔의 REST API 키, Client Secret, 어드민 키 (리디렉션 URI: `http://localhost:5173/api/auth/kakao/callback`) |
| `FSS_API_KEY` | finlife.fss.or.kr 오픈 API 인증키 |
| `CORS_ORIGIN` | 선택. 프론트 주소가 `http://localhost:5173`이 아닐 때만 넣는다 |

처음에는 적금·뉴스 데이터가 비어 있다. 가입한 뒤 내 계정을 관리자로 바꾸고 수동으로 한 번 수집하면 된다. 군적금은 마이그레이션으로 들어가서 따로 할 일이 없다.

```bash
docker exec -it ws-postgres psql -U ws_app -d ws -c "UPDATE users SET role = 'ADMIN' WHERE nickname = '내닉네임';"
# 그다음 로그인한 브라우저 콘솔에서
fetch('/api/admin/savings/sync', { method: 'POST' })
fetch('/api/admin/info-posts/collect', { method: 'POST' })
```

검사 명령

```bash
cd backend && npm run lint && npm run build && npm test   # 단위 테스트 (이자 계산, 가입 대상 분류, 우대조건 분석)
cd frontend && npm run lint && npm run build
```

## 프로젝트 구조

```
WS/
├─ docker-compose.yml       PostgreSQL
├─ docs/schema.sql          현재 DB 구조 (마이그레이션 결과를 pg_dump로 뽑은 것)
├─ backend/src
│  ├─ auth/                 소셜 로그인(providers/), JWT 쿠키, 가드, 계정 연결·탈퇴
│  ├─ users/  posts/  comments/  likes/  info-posts/
│  ├─ savings/              동기화, 조회·북마크, recommend/(분류·분석·이자 계산·추천)
│  ├─ home/  mypage/        화면용 묶음 API
│  ├─ common/               공통 DTO, 오류 필터
│  └─ database/migrations/  DB 변경 기록
└─ frontend/src
   ├─ pages/  pages/mypage/
   ├─ components/  components/ui/
   └─ api/  auth/  types/  utils/
```

## ERD

```mermaid
erDiagram
  users ||--o{ user_auths : "로그인 수단"
  users ||--o{ refresh_tokens : "로그인 유지"
  users ||--o{ user_posts : "작성"
  users ||--o{ comments : "작성"
  users ||--o{ post_likes : "좋아요"
  users ||--o{ bookmarks : "북마크"
  user_posts ||--o{ comments : "CASCADE"
  user_posts ||--o{ post_likes : "CASCADE"
  info_posts ||--o{ comments : "CASCADE"
  info_posts ||--o{ post_likes : "CASCADE"
  savings_products ||--o{ savings_options : "기간·유형별 금리"
  savings_products ||--o{ bookmarks : "북마크됨"

  users {
    bigint id PK
    varchar nickname "탈퇴 시 NULL"
    varchar email "탈퇴 시 NULL"
    varchar role "USER | ADMIN"
    timestamptz deleted_at
  }
  user_auths {
    bigint id PK
    bigint user_id FK
    varchar provider "GOOGLE | KAKAO"
    varchar provider_user_id
    timestamptz last_login_at
  }
  refresh_tokens {
    bigint id PK
    bigint user_id FK
    char token_hash "sha256"
    timestamptz expires_at
  }
  user_posts {
    bigint id PK
    bigint user_id FK
    varchar title
    text content
    int like_count
    int view_count
  }
  info_posts {
    bigint id PK
    text url UK
    varchar title
    varchar publisher
    int like_count
    timestamptz published_at
  }
  comments {
    bigint id PK
    bigint user_id FK
    bigint user_post_id FK "둘 중 하나만"
    bigint info_post_id FK "둘 중 하나만"
    text content
  }
  post_likes {
    bigint id PK
    bigint user_id FK
    bigint user_post_id FK "둘 중 하나만"
    bigint info_post_id FK "둘 중 하나만"
  }
  savings_products {
    int id PK
    varchar fin_co_no "UK(fin_co_no, fin_product_code)"
    varchar fin_product_code
    varchar bank_name
    varchar fin_group "020000 은행 | 030300 저축은행"
    text_array targets "가입 대상 분류"
    jsonb preferences "우대조건 분석"
    boolean is_active
    varchar source "fss 공시 | manual 직접 등록"
    date tax_free_until "비과세 가입 기한"
    boolean gov_matching "정부 매칭 여부"
  }
  savings_options {
    int id PK
    int product_id FK
    int save_term
    char rsrv_type "S 정액 | F 자유"
    char intr_rate_type "S 단리 | M 복리"
    numeric base_rate
    numeric max_rate
  }
  bookmarks {
    bigint id PK
    bigint user_id FK
    int product_id FK
  }
```

## 설계 결정

- **users와 user_auths를 나눈 이유**: 한 사람이 구글·카카오를 모두 연결할 수 있게, 회원 정보(닉네임·권한)와 로그인 수단(소셜 종류·소셜 ID)을 분리했다. `UNIQUE(provider, provider_user_id)`로 한 소셜 계정이 두 회원에 붙지 않게, `UNIQUE(user_id, provider)`로 한 회원에 같은 소셜이 두 개 붙지 않게 막았다.
- **탈퇴 시 삭제 대신 익명화**: 회원 행을 지우면 글과 댓글이 같이 사라지거나 외래키가 깨진다. 그래서 닉네임·이메일을 NULL로 지우고 `deleted_at`만 남겨, 글과 댓글은 "(탈퇴한 회원)"으로 보이게 했다. 로그인 수단·북마크·토큰은 한 트랜잭션으로 지워서 같은 소셜 계정으로 다시 가입할 수 있다. 닉네임 UNIQUE는 `WHERE deleted_at IS NULL` 부분 인덱스라 탈퇴한 사람의 닉네임을 다른 사람이 쓸 수 있다.
- **like_count를 저장하고 CTE로 갱신**: 목록을 인기순으로 정렬할 때마다 좋아요를 세면 느려서 글에 개수를 저장했다. `INSERT ... ON CONFLICT DO NOTHING RETURNING`과 `UPDATE`를 한 문장(CTE)으로 묶어 **실제로 추가·삭제된 경우에만** 개수가 바뀐다. 버튼을 연타해도 개수가 틀어지지 않고, 관리자 API(`GET /admin/check/likes`)로 정합성을 확인할 수 있다.
- **트리거를 쓰지 않은 이유**: 개수 갱신 규칙을 DB 트리거에 숨기면 코드만 보고는 동작을 알 수 없고 테스트하기도 어렵다. 같은 효과를 애플리케이션의 SQL 한 문장으로 얻을 수 있어서 코드에 두었다.
- **판매 종료 상품을 지우지 않는 이유**: 공시에서 빠진 상품을 지우면 그 상품을 북마크한 기록이 깨진다. `is_active = false`로만 바꿔서 비교 목록에서는 빠지고 북마크에는 "판매 종료"로 남게 했다. 다시 공시되면 동기화 때 판매 중으로 돌아온다.
- **공시에 없는 상품은 직접 등록 (`source = 'manual'`)**: 장병내일준비적금(군적금)은 금감원 적금 공시 API에 없어서 마이그레이션으로 직접 넣었다. 동기화는 `source = 'fss'`인 상품만 갱신·판매 종료하고, 직접 등록 상품은 금융회사 코드를 `MANUAL`로 두어 공시 상품과 키가 겹치지 않게 해서 덮어쓰거나 지우지 않는다. 비과세는 `tax_free_until`(가입 기한)으로 저장해서 기한이 지나면 자동으로 세금을 빼고 계산한다. 정부 매칭지원금은 은행 이자가 아니라서 수령액에 넣지 않고 "정부 매칭 별도"로 따로 안내한다.
- **상품을 (금융회사 코드, 상품 코드)로 구분**: 저축은행끼리 같은 상품 코드(`310001` 등)를 함께 써서 상품 코드만으로는 상품이 하나로 정해지지 않았다.
- **로그인 토큰은 httpOnly 쿠키**: 자바스크립트가 토큰을 읽을 수 없게 해서 XSS로 토큰이 새는 것을 막았다. access 토큰은 15분, refresh 토큰은 14일이고 DB에는 sha256 해시만 저장한다. 401이 오면 프론트가 자동으로 한 번 갱신한다. 토큰에는 용도(`typ`)를 넣어서 가입용 토큰을 로그인 토큰으로 쓸 수 없다.
- **탈퇴는 두 번 확인**: 다른 사이트가 링크 하나로 탈퇴를 시작하지 못하게, 탈퇴 화면에서 "탈퇴합니다"를 POST로 보내 5분짜리 확인 쿠키를 받아야 소셜 재인증을 시작할 수 있다. 콜백에서도 그 쿠키를 확인하고 바로 지운다. 재인증 때는 구글·카카오에 로그인 화면을 다시 띄우도록 요청한다.
- **기본 보안 설정**: helmet으로 보안 헤더를 붙이고, 요청 횟수를 제한하고(전체 분당 60회, 가입·글·댓글·로그인 시작은 분당 10회), 모든 SQL은 파라미터로 넘긴다. DB 포트는 내 컴퓨터(127.0.0.1)에서만 열린다.
- **응답은 항상 DTO**: 엔티티를 그대로 내보내지 않아서 DB 구조가 API 모양에 묶이지 않는다. 오류는 모두 `{ statusCode, message }` 한 가지 모양이다.
- **뉴스는 금융위원회 보도자료만**: 언론사 RSS와 네이버 뉴스 검색은 이용 조건이 맞지 않아 쓰지 않았다. 금융위원회는 국가기관이고 보도자료는 업무상 작성해 공표한 글이라 저작권법 제24조의2에 따라 허락 없이 이용할 수 있다. 대신 출처 표시는 지켜야 해서 목록·상세·푸터에 "금융위원회"를 밝혔다. 보도자료 안의 사진·첨부파일은 외부 저작물일 수 있어 가져오지 않는다. 금융위 저작권정책상 수익 목적이면 사전 협의가 필요하므로, 광고나 유료화를 하게 되면 그때 금융위원회에 문의한다. 금융위가 안내한 RSS 주소는 동작하지 않아서 보도자료 목록 페이지를 읽고, 새 글만 상세 페이지를 열어 요약을 만든다.
- **이자 계산을 단위 테스트로 검증**: 적금은 매달 넣은 돈마다 예치 기간이 달라서 "원금 × 금리"로 계산하면 틀린다. 단리·월복리·세금(15.4%)·비과세 계산과 가입 대상 분류, 우대조건 분석을 Jest 테스트로 고정했다 (`npm test`).

## 알려진 한계와 개선할 점

- **1인 1계정을 보장하지 않음**: 소셜 로그인만 쓰기 때문에 서로 다른 구글·카카오 계정이면 같은 사람도 여러 번 가입할 수 있다. 이메일이 같으면 가입을 막지만 이메일이 없거나 다르면 구분할 수 없다.
- **구글 연결 해제 시 구글 쪽 연결이 남음**: 구글 토큰을 저장하지 않아서 마이페이지에서 구글을 해제해도 구글 계정 설정의 "연결된 앱"에는 남는다. 사용자가 구글 계정 설정에서 직접 끊어야 한다. (탈퇴할 때 구글로 재인증한 경우에는 그때 받은 토큰으로 끊는다.)
- **가입 대상·우대조건은 문장 분석 결과**: 금감원 API가 자유 문장으로 주기 때문에 키워드로 분류한다. 100% 정확하지 않아서 화면에 원문도 함께 보여주고, 적용 금리는 상품의 최고 금리를 넘지 않게 막았다.
- **군적금 금리는 직접 관리**: 공시 데이터가 없어서 은행 공식 상품설명서로 금리를 확인한 KB국민·하나·신한·우리은행 4곳만 은행별로 등록했다. 나머지 10곳은 확인된 공통 조건(15개월 이상 기본금리 연 5.0%)만 묶어서 넣었다. 금리·한도·비과세 기한이 바뀌면 마이그레이션으로 직접 고쳐야 한다.
- **보도자료 수집은 페이지 구조에 의존**: 금융위원회 누리집의 HTML을 읽기 때문에 게시판 구조가 바뀌면 수집이 멈춘다. 이때는 경고 로그가 남는다.
- **조회수는 새로고침할 때마다 올라감**: 같은 사람의 반복 조회를 막지 않는다.
- **최고 한도의 의미**: 금감원 문서의 "최고한도"가 월 한도인지 총액 한도인지 상품마다 다를 수 있어서 추천에서는 월 납입액과 비교한다. 하루 한도가 있는 31일 적금처럼 월 단위 계산이 맞지 않는 상품은 추천에서 빠진다.

## 데이터 출처

- 적금: 금융감독원 금융상품통합비교공시 오픈 API
- 뉴스: 금융위원회 보도자료 (fsc.go.kr). 제목·요약 300자·원문 링크만 저장하고 사진·첨부파일은 쓰지 않는다
- 군적금: 병무청·은행 보도자료를 보고 직접 등록 (2026년 12월 기준)

표시된 금리와 수령액은 참고용이며 실제 가입 조건에 따라 달라질 수 있다.

## 화면

### 메인
![메인 페이지](docs/images/home.png)

### 적금 추천
![적금 추천](docs/images/recommend.png)

### 적금 상세
![적금 상세](docs/images/savings-detail.png)