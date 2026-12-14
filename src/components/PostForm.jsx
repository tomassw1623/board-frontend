import { Link, useLocation, useNavigate } from "react-router-dom";
import { savePost, categories } from "../api/board";
import { useAction } from "../hooks/useApi";

async function encodeImage(file) {
  if (!file?.name) return null;
  if (
    file.size > 3 * 1024 * 1024 ||
    !["image/jpeg", "image/png"].includes(file.type)
  )
    throw new Error("3MB 이하의 PNG 또는 JPEG 파일을 선택해주세요.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("사진을 읽지 못했습니다."));
    reader.readAsDataURL(file);
  });
}

export default function PostForm({ post }) {
  const navigate = useNavigate();
  const action = useAction();
  const { search, state } = useLocation();
  const path = post ? "/posts/" + post.id : "/posts";
  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    action.run(async () => {
      if (values.removeImage && values.image.name)
        throw new Error("이미지 교체와 삭제 중 하나만 선택해주세요.");
      await savePost(post?.id, values, await encodeImage(values.image));
      navigate(path + search, { replace: true, state });
    });
  }
  return (
    <form className="panel stack" onSubmit={submit}>
      <h1>{post ? "게시글 수정" : "새 글 쓰기"}</h1>
      <label>
        카테고리
        <select name="category" defaultValue={post?.category}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        제목
        <input
          required
          maxLength={255}
          name="title"
          defaultValue={post?.title}
        />
      </label>
      <label>
        내용
        <textarea
          required
          rows={10}
          maxLength={10000}
          name="content"
          defaultValue={post?.content}
        />
      </label>
      <label>
        사진 한 장 · PNG 또는 JPEG, 3MB 및 800만 화소 이하
        <input name="image" type="file" accept="image/png,image/jpeg" />
      </label>
      {post?.hasImage && (
        <label>
          <input name="removeImage" type="checkbox" /> 기존 사진 삭제
        </label>
      )}
      {action.error && <p role="alert">{action.error}</p>}
      <div className="row">
        <button disabled={action.busy} className="primary">
          {action.busy ? "저장 중…" : "저장"}
        </button>
        <Link to={path + search} state={state}>
          취소
        </Link>
      </div>
    </form>
  );
}
