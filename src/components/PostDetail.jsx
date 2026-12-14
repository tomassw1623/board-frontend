import { useState, useEffect } from "react";
import { checkResponse } from "../api";

function PostDetail({ selectedPost, member, onBack, onDelete, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editTitle, setEditTitle] = useState(selectedPost.title);
  const [editContent, setEditContent] = useState(selectedPost.content);

  const [comments, setComments] = useState([]);
  const [commentContent, setCommentContent] = useState("");

  // ★ 내가 쓴 글인지 (화면 표시용. 실제 권한 검사는 서버가 한다)
  const isMyPost = member && member.id === selectedPost.memberId;

  const fetchComments = (postId) => {
    fetch(`http://localhost:8080/api/posts/${postId}/comments`)
      .then(checkResponse)
      .then((res) => res.json())
      .then((data) => setComments(data))
      .catch((err) => console.error("댓글 조회 실패:", err));
  };

  useEffect(() => {
    fetchComments(selectedPost.id);
  }, [selectedPost.id]);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentContent.trim()) {
      alert("댓글 내용을 입력해주세요!");
      return;
    }

    fetch(`http://localhost:8080/api/posts/${selectedPost.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // ★
      body: JSON.stringify({ content: commentContent }), // ★ author 삭제
    })
      .then(checkResponse)
      .then(() => {
        setCommentContent("");
        fetchComments(selectedPost.id);
      })
      .catch((err) => alert(err.message));
  };

  const handleCommentDelete = (commentId) => {
    if (window.confirm("댓글을 삭제하시겠습니까?")) {
      fetch(`http://localhost:8080/api/comments/${commentId}`, {
        method: "DELETE",
        credentials: "include", // ★
      })
        .then(checkResponse)
        .then(() => fetchComments(selectedPost.id))
        .catch((err) => alert(err.message));
    }
  };

  return (
    <article className="post-detail"
    >
      <h3>{isEditing ? "게시글 수정" : "게시글 상세 보기"}</h3>

      <p>
        <strong>번호:</strong> {selectedPost.id}
      </p>

      <div>
        <strong>제목: </strong>
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />
        ) : (
          <span>{selectedPost.title}</span>
        )}
      </div>

      <p>
        <strong>작성자:</strong> {selectedPost.author}
      </p>
      <p>
        <strong>작성일:</strong>{" "}
        {selectedPost.createdAt
          ? selectedPost.createdAt.replace("T", " ").substring(0, 19)
          : ""}
      </p>
      <p>
        <strong>조회수:</strong> {selectedPost.views}
      </p>
      <hr />

      <div className="post-content">
        <strong>내용:</strong>
        {isEditing ? (
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
          />
        ) : (
          <p>{selectedPost.content}</p>
        )}
      </div>

      {/* 버튼 영역 */}
      {isEditing ? (
        <>
          <button
            disabled={isSaving}
            onClick={async () => {
              setIsSaving(true);
              try {
                await onUpdate(selectedPost.id, editTitle, editContent);
                setIsEditing(false);
              } catch (error) {
                alert(error.message);
              } finally {
                setIsSaving(false);
              }
            }}
            className="primary"
          >
            수정 완료
          </button>
          <button
            onClick={() => {
              setEditTitle(selectedPost.title);
              setEditContent(selectedPost.content);
              setIsEditing(false);
            }}
            disabled={isSaving}
          >
            취소
          </button>
        </>
      ) : (
        <>
          {/* ★ 내 글일 때만 수정/삭제 버튼 표시 */}
          {isMyPost && (
            <>
              <button onClick={() => setIsEditing(true)}>
                수정하기
              </button>
              <button onClick={() => onDelete(selectedPost.id)} className="danger">
                삭제하기
              </button>
            </>
          )}
          <button onClick={onBack}>
            목록으로
          </button>
        </>
      )}

      {/* 💬 댓글 영역 */}
      <hr />
      <h4>댓글</h4>

      {/* ★ 로그인했을 때만 댓글 작성 폼 표시 */}
      {member ? (
        <form onSubmit={handleCommentSubmit}>
          <div className="comment-input">
            <input
              type="text"
              placeholder={`${member.nickname}(으)로 댓글 작성`}
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
            />
            <button
              type="submit" className="primary"
            >
              댓글 등록
            </button>
          </div>
        </form>
      ) : (
        <p className="muted">
          댓글을 작성하려면 로그인해주세요.
        </p>
      )}

      {/* 댓글 목록 */}
      <div>
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div
              key={comment.id} className="comment"
            >
              <div className="comment-meta">
                <strong>{comment.author}</strong>
                <span
                >
                  {comment.createdAt
                    ? comment.createdAt.replace("T", " ").substring(0, 19)
                    : ""}
                </span>
                {/* ★ 내 댓글일 때만 삭제 버튼 표시 */}
                {member && member.id === comment.memberId && (
                  <button
                    onClick={() => handleCommentDelete(comment.id)}
                  >
                    삭제
                  </button>
                )}
              </div>
              <p>
                {comment.content}
              </p>
            </div>
          ))
        ) : (
          <p className="muted">
            작성된 댓글이 없습니다.
          </p>
        )}
      </div>
    </article>
  );
}

export default PostDetail;