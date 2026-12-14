import { useState } from "react";

function PostList({ posts, onRowClick, totalPages, currentPage, onPageChange, onSearch }) {
  const [searchInput, setSearchInput] = useState("");

  return (
    <section className="board-panel" aria-labelledby="post-list-heading">
      <h2 id="post-list-heading" className="section-title">게시글 목록</h2>
      <ul className="post-list">
        {posts.map((post) => {
          const date = post.createdAt?.replace("T", " ");
          return (
            <li key={post.id}>
              <button type="button" className="post-row" onClick={() => onRowClick(post.id)}>
                <span className="post-number">#{post.id}</span>
                <span className="post-title">{post.title}</span>
                <span className="post-author">{post.author || post.writer}</span>
                <span className="post-views">조회 {post.views}</span>
                {date && <time className="post-date" dateTime={post.createdAt} title={date}>{date.slice(0, 16)}</time>}
              </button>
            </li>
          );
        })}
        {posts.length === 0 && <li className="empty-list">표시할 게시글이 없습니다.</li>}
      </ul>
      <nav className="pagination" aria-label="게시글 페이지">
        {Array.from({ length: totalPages }, (_, index) => {
          const page = index + 1;
          return (
            <button key={page} type="button" aria-current={page === currentPage ? "page" : undefined} onClick={() => onPageChange(page)}>
              {page}
            </button>
          );
        })}
      </nav>
      <form className="search-form" onSubmit={(event) => {
        event.preventDefault();
        onSearch(searchInput);
      }}>
        <input type="search" aria-label="제목 또는 내용 검색" placeholder="제목 또는 내용 검색" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} />
        <button className="primary" type="submit">검색</button>
      </form>
    </section>
  );
}

export default PostList;
