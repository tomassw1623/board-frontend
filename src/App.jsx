import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { api } from "./api";
import { useAction, useQuery } from "./hooks/useApi";
import AuthForm from "./components/AuthForm";
import PostList from "./components/PostList";
import PostDetail from "./components/PostDetail";
import PostForm from "./components/PostForm";
import MyPage from "./components/MyPage";
import Status from "./components/Status";
import "./App.css";

function Board({ initial }) {
  const [member, setMember] = useState(initial);
  const action = useAction();
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const clear = () => setMember(null);
    window.addEventListener("session-ended", clear);
    return () => window.removeEventListener("session-ended", clear);
  }, []);
  const login = (
    <Navigate
      to="/login"
      replace
      state={{ from: location.pathname + location.search }}
    />
  );
  const logout = () =>
    action.run(async () => {
      await api("/members/logout", "POST");
      setMember(null);
      navigate("/posts", { replace: true });
    });
  return (
    <main>
      <header>
        <Link className="brand" to="/posts">
          모두의 게시판
        </Link>
        <nav>
          {member ? (
            <>
              <Link to="/mypage">{member.nickname} · 마이페이지</Link>
              <button onClick={logout} disabled={action.busy}>
                로그아웃
              </button>
            </>
          ) : (
            <Link
              to="/login"
              state={{ from: location.pathname + location.search }}
            >
              로그인
            </Link>
          )}
        </nav>
      </header>
      {action.error && <p role="alert">{action.error}</p>}
      <Routes key={member?.id ?? "guest"}>
        <Route path="/posts" element={<PostList member={member} />} />
        <Route path="/posts/write" element={member ? <PostForm /> : login} />
        <Route path="/posts/:id" element={<PostDetail member={member} />} />
        <Route
          path="/posts/:id/edit"
          element={
            member ? <PostDetail key="edit" member={member} editing /> : login
          }
        />
        <Route
          path="/mypage"
          element={
            member ? <MyPage member={member} onChange={setMember} /> : login
          }
        />
        <Route
          path="/login"
          element={
            member ? (
              <Navigate
                replace
                to={
                  location.state?.from === "/login"
                    ? "/posts"
                    : location.state?.from || "/posts"
                }
              />
            ) : (
              <AuthForm onLogin={setMember} />
            )
          }
        />
        <Route path="*" element={<Navigate replace to="/posts" />} />
      </Routes>
    </main>
  );
}

export default function App() {
  const session = useQuery("/members/me");
  if (session.loading || session.error)
    return (
      <main>
        <Status query={session} />
      </main>
    );
  return (
    <BrowserRouter>
      <Board initial={session.data} />
    </BrowserRouter>
  );
}
