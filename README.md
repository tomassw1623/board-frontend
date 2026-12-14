# 모두의 게시판

React 19, React Router, Vite로 만든 [Spring Boot 게시판](https://github.com/tomassw1623/board-backend)의 프론트엔드입니다.

## 실행

백엔드를 실행한 뒤 아래 명령으로 개발 서버를 시작합니다.

```sh
npm ci
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다. 기본 API 주소는 http://localhost:8080/api 입니다.
변경하려면 프로젝트 루트의 `.env.local`에 `VITE_API_URL=http://localhost:8080/api` 형식으로 지정하고 개발 서버를 재시작합니다.
세션 쿠키를 사용하므로 프론트와 백엔드의 호스트 이름을 통일합니다. 배포 시에는 직접 접근한 페이지 주소도 index.html로 연결되도록 설정합니다.

## 화면

| 주소 | 기능 |
|---|---|
| /posts | 분류, 검색 범위, 검색어, 최신순·조회순·좋아요순, 페이지 번호를 URL에 보관 |
| /posts/:id | 첨부 사진, 좋아요, 댓글 수정·삭제, 한 단계 답글 |
| /posts/write | 글 작성과 사진 한 장 첨부 |
| /posts/:id/edit | 작성자만 본문, 분류, 사진 변경 가능 |
| /login | 로그인 및 회원가입 |
| /mypage | 내 글, 내 댓글, 닉네임·비밀번호 변경 |

`src/App.jsx`에서 라우팅과 로그인 상태를 관리합니다. `src/api.js`는 공통 HTTP 처리, `src/api/board.js`는 글·댓글·좋아요 요청, `src/hooks/useApi.js`는 이전 조회 취소 및 중복 제출 방지를 담당합니다.

`npm run lint`와 `npm run build`로 검사합니다.
