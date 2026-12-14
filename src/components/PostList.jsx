import { Link, useSearchParams } from "react-router-dom";
import { categories } from "../api/board";
import { useQuery } from "../hooks/useApi";
import Status from "./Status";

function Pagination({ page, total, change }) {
  if (total < 2) return null;
  const start = Math.max(1, Math.min(page - 2, total - 4));
  return (
    <nav className="pages" aria-label="게시글 페이지">
      <button disabled={page <= 1} onClick={() => change(page - 1)}>
        이전
      </button>
      {Array.from({ length: Math.min(5, total) }, (_, i) => start + i).map(
        (n) => (
          <button
            key={n}
            aria-current={n === page ? "page" : undefined}
            onClick={() => change(n)}
          >
            {n}
          </button>
        ),
      )}
      <button disabled={page >= total} onClick={() => change(page + 1)}>
        다음
      </button>
    </nav>
  );
}

export default function PostList({ member, mine = false }) {
  const [params, setParams] = useSearchParams();
  const query = new URLSearchParams(params);
  query.set("mine", String(mine));
  const result = useQuery("/posts?" + query);
  const data = result.data;
  const search = params.toString() ? "?" + params : "";
  function change(values) {
    setParams({ ...Object.fromEntries(params), page: "1", ...values });
  }
  return (
    <section>
      <div className="row between">
        <h1>{mine ? "내가 쓴 글" : "게시글 목록"}</h1>
        {member && (
          <Link className="primary" to="/posts/write">
            글쓰기
          </Link>
        )}
      </div>
      <form
        className="toolbar"
        key={search}
        onSubmit={(event) => {
          event.preventDefault();
          change(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <select
          aria-label="카테고리"
          value={params.get("category") || ""}
          onChange={(e) => change({ category: e.target.value })}
        >
          <option value="">전체 분류</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="정렬"
          value={params.get("sort") || "latest"}
          onChange={(e) => change({ sort: e.target.value })}
        >
          <option value="latest">최신순</option>
          <option value="views">조회순</option>
          <option value="popular">좋아요순</option>
        </select>
        <select
          name="field"
          aria-label="검색 범위"
          defaultValue={params.get("field") || "all"}
        >
          <option value="all">제목 + 내용</option>
          <option value="title">제목</option>
          <option value="content">내용</option>
          <option value="author">작성자</option>
        </select>
        <input
          name="keyword"
          type="search"
          aria-label="검색어"
          defaultValue={params.get("keyword") || ""}
          placeholder="검색어 입력"
        />
        <button>검색</button>
        <button type="button" onClick={() => setParams({})}>
          초기화
        </button>
      </form>
      <div className="panel list">
        <Status query={result} />
        {data?.posts.length === 0 && <p>표시할 게시글이 없습니다.</p>}
        {data?.posts.map((post) => (
          <Link
            key={post.id}
            to={"/posts/" + post.id + search}
            state={{ mine }}
            className="post"
          >
            <span className="tag">{post.category}</span>
            <strong>
              {post.title} <em>[{post.commentCount}]</em>
            </strong>
            <small>
              {post.author} · {post.createdAt?.slice(0, 10)}
            </small>
            <small>
              조회 {post.views} · 좋아요 {post.likeCount}
            </small>
          </Link>
        ))}
      </div>
      {data && (
        <Pagination
          page={data.currentPage}
          total={data.totalPages}
          change={(page) => change({ page })}
        />
      )}
    </section>
  );
}
