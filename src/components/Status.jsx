export default function Status({ query }) {
  if (query.loading) return <p role="status">불러오는 중…</p>;
  if (query.error)
    return (
      <p role="alert">
        {query.error} <button onClick={query.reload}>다시 시도</button>
      </p>
    );
  return null;
}
