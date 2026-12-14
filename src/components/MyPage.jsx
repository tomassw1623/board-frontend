import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAction, useQuery } from "../hooks/useApi";
import PostList from "./PostList";
import Status from "./Status";

function MyComments() {
  const query = useQuery("/members/me/comments");
  return (
    <section className="panel list">
      <h2>내가 쓴 댓글</h2>
      <Status query={query} />
      {query.data?.length === 0 && <p>작성한 댓글이 없습니다.</p>}
      {query.data?.map((c) => (
        <Link
          className="post"
          key={c.id}
          to={"/posts/" + c.postId + "?tab=comments"}
          state={{ mine: true }}
        >
          <small>글 #{c.postId}</small>
          <strong>{c.content}</strong>
          <small>{c.createdAt?.slice(0, 10)}</small>
        </Link>
      ))}
    </section>
  );
}

function Profile({ member, onChange }) {
  const action = useAction();
  const [saved, setSaved] = useState(false);
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setSaved(false);
    action.run(async () => {
      if (body.newPassword !== body.confirm)
        throw new Error("새 비밀번호가 서로 다릅니다.");
      const result = await api("/members/me", "PUT", {
        nickname: body.nickname,
        currentPassword: body.currentPassword,
        newPassword: body.newPassword || null,
      });
      form.reset();
      onChange(result);
      setSaved(true);
    });
  }
  return (
    <form
      className="panel stack narrow"
      onSubmit={submit}
      key={member.nickname}
    >
      <h2>회원정보 수정 · {member.username}</h2>
      <label>
        닉네임
        <input
          required
          name="nickname"
          defaultValue={member.nickname}
          minLength={2}
          maxLength={20}
        />
      </label>
      <label>
        현재 비밀번호
        <input
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          required
        />
      </label>
      <label>
        새 비밀번호 (선택)
        <input
          type="password"
          name="newPassword"
          autoComplete="new-password"
          minLength={8}
          maxLength={64}
        />
      </label>
      <label>
        새 비밀번호 확인
        <input type="password" name="confirm" autoComplete="new-password" />
      </label>
      {action.error && <p role="alert">{action.error}</p>}
      {saved && <p role="status">회원정보를 저장했습니다.</p>}
      <button className="primary" disabled={action.busy}>
        변경 사항 저장
      </button>
    </form>
  );
}

export default function MyPage({ member, onChange }) {
  const [params] = useSearchParams();
  const tab = params.get("tab") || "posts";
  return (
    <>
      <nav>
        {[
          ["posts", "내 글"],
          ["comments", "내 댓글"],
          ["profile", "회원정보 수정"],
        ].map(([id, label]) => (
          <Link
            key={id}
            aria-current={tab === id ? "page" : undefined}
            to={"?tab=" + id}
          >
            {label}
          </Link>
        ))}
      </nav>
      {tab === "profile" ? (
        <Profile member={member} onChange={onChange} />
      ) : tab === "comments" ? (
        <MyComments />
      ) : (
        <PostList member={member} mine />
      )}
    </>
  );
}
