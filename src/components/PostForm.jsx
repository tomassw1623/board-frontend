function PostForm({ title, setTitle, content, setContent, onSubmit }) {
  return (
    <form className="compose-form"
      onSubmit={onSubmit}
    >
      <h3>글 작성하기</h3>
      <div>
        <input
          type="text"
          placeholder="제목을 입력하세요"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div>
        <textarea
          placeholder="내용을 입력하세요"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>
      <button
        type="submit" className="primary"
      >
        등록하기
      </button>
    </form>
  );
}

export default PostForm;