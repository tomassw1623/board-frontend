import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { setLike } from "../api/board";
import { api, base } from "../api";
import { useAction, useQuery } from "../hooks/useApi";
import Status from "./Status";
import PostForm from "./PostForm";
import Comments from "./Comments";

function Like({ path, count }) {
  const [total, setTotal] = useState(count);
  const liked = useQuery(path + "/like");
  const action = useAction();
  if (liked.loading || liked.error) return <Status query={liked} />;
  return (
    <>
      <button
        aria-pressed={liked.data}
        disabled={action.busy}
        onClick={() =>
          action.run(async () => {
            await setLike(path, !liked.data);
            liked.reload();
            setTotal((value) => value + (liked.data ? -1 : 1));
          })
        }
      >
        {liked.data ? "♥ 좋아요 취소" : "♡ 좋아요"} {total}
      </button>
      {action.error && <p role="alert">{action.error}</p>}
    </>
  );
}

export default function PostDetail({ member, editing }) {
  const { id } = useParams();
  const { search, state } = useLocation();
  const navigate = useNavigate();
  const path = "/posts/" + id;
  const list = (state?.mine && member ? "/mypage" : "/posts") + search;
  const query = useQuery(path);
  const action = useAction();
  const post = query.data;
  const owned = member && member.id === post?.memberId;
  if (!post)
    return (
      <>
        <Link to={list}>← 목록으로</Link>
        <Status query={query} />
      </>
    );
  if (editing)
    return owned ? (
      <PostForm post={post} />
    ) : (
      <p role="alert">작성자만 수정할 수 있습니다.</p>
    );
  function remove() {
    if (window.confirm("게시글과 댓글을 삭제할까요?"))
      action.run(async () => {
        await api(path, "DELETE");
        navigate(list, { replace: true });
      });
  }
  return (
    <>
      <Link to={list}>← 목록으로</Link>
      <article className="panel stack">
        <div>
          <span className="tag">{post.category}</span>
          <h1>{post.title}</h1>
          <small>
            {post.author} · {post.createdAt?.slice(0, 16).replace("T", " ")} ·
            조회 {post.views}
          </small>
        </div>
        <p className="body">{post.content}</p>
        {post.hasImage && (
          <img src={base + path + "/image"} alt="게시글 첨부 사진" />
        )}
        <div className="row">
          {member ? (
            <Like path={path} count={post.likeCount} />
          ) : (
            <small>좋아요 {post.likeCount}</small>
          )}
          {owned && (
            <>
              <Link to={path + "/edit" + search} state={state}>
                수정
              </Link>
              <button
                className="danger"
                disabled={action.busy}
                onClick={remove}
              >
                삭제
              </button>
            </>
          )}
        </div>
        {action.error && <p role="alert">{action.error}</p>}
      </article>
      <Comments key={id} path={path + "/comments"} member={member} />
    </>
  );
}
