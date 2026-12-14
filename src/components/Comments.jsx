import { useState } from "react";
import { saveComment } from "../api/board";
import { api } from "../api";
import { useAction, useQuery } from "../hooks/useApi";
import Status from "./Status";

function CommentForm({ path, edit, parentId, done, cancel }) {
  const action = useAction();
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const content = form.elements.content.value.trim();
    action.run(async () => {
      if (!content) throw new Error("댓글을 입력해주세요.");
      await saveComment(path, edit, content, parentId);
      form.reset();
      done();
    });
  }
  const label = edit ? "수정 완료" : parentId ? "답글 등록" : "댓글 등록";
  return (
    <form onSubmit={submit}>
      <div className="row">
        <textarea
          name="content"
          rows={2}
          aria-label={label}
          required
          maxLength={1000}
          placeholder="내용을 입력하세요"
          defaultValue={edit?.content}
          disabled={action.busy}
        />
        <button className="primary" disabled={action.busy}>
          {label}
        </button>
        {cancel && (
          <button type="button" disabled={action.busy} onClick={cancel}>
            취소
          </button>
        )}
      </div>
      {action.error && <p role="alert">{action.error}</p>}
    </form>
  );
}

export default function Comments({ path, member }) {
  const query = useQuery(path);
  const [active, setActive] = useState(null);
  const action = useAction();
  const close = () => setActive(null);
  function refresh() {
    close();
    query.reload();
  }
  function remove(id) {
    if (window.confirm("댓글을 삭제할까요?"))
      action.run(async () => {
        await api("/comments/" + id, "DELETE");
        refresh();
      });
  }
  return (
    <section className="panel stack">
      <h2>댓글 {query.data?.filter((c) => !c.deleted).length}</h2>
      {member && <CommentForm path={path} done={refresh} />}
      <Status query={query} />
      {action.error && <p role="alert">{action.error}</p>}
      {query.data?.map((c) => (
        <div key={c.id} className={c.parentId ? "reply" : "comment"}>
          {c.deleted ? (
            <small>삭제된 댓글입니다.</small>
          ) : (
            <>
              <div className="row">
                <strong>
                  {c.parentId && "↳ "}
                  {c.author}
                </strong>
                <small>{c.createdAt?.slice(0, 16).replace("T", " ")}</small>
                {member && !c.parentId && (
                  <button onClick={() => setActive({ id: c.id })}>답글</button>
                )}
                {member && member.id === c.memberId && (
                  <>
                    <button onClick={() => setActive({ id: c.id, edit: c })}>
                      수정
                    </button>
                    <button
                      className="danger"
                      disabled={action.busy}
                      onClick={() => remove(c.id)}
                    >
                      삭제
                    </button>
                  </>
                )}
              </div>
              <p className="body">{c.content}</p>
              {active?.id === c.id && (
                <CommentForm
                  key={String(!!active.edit)}
                  path={path}
                  parentId={c.id}
                  edit={active.edit}
                  cancel={close}
                  done={refresh}
                />
              )}
            </>
          )}
        </div>
      ))}
    </section>
  );
}
