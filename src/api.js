export const base = (
  import.meta.env.VITE_API_URL || "http://localhost:8080/api"
).replace(/\/$/, "");

export async function api(path, method = "GET", body, signal) {
  const response = await fetch(base + path, {
    method,
    signal,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== "/members/login") {
      window.dispatchEvent(new Event("session-ended"));
    }
    if (response.status === 401 && path === "/members/me" && method === "GET")
      return null;
    const details = Object.values(data?.errors || {}).join(" ");
    throw new Error(details || data?.message || "요청에 실패했습니다.");
  }
  return data;
}
