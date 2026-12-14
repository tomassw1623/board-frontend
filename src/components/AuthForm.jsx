import { useState } from "react";
import { login, signup } from "../api";

function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (mode === "login") {
      login({ username, password })
        .then((member) => {
          setPassword("");
          onLogin(member);
        })
        .catch((error) => alert(error.message));
    } else {
      signup({ username, password, nickname })
        .then(() => {
          alert("회원가입이 완료되었습니다. 로그인해주세요.");
          setPassword("");
          setNickname("");
          setMode("login");
        })
        .catch((error) => alert(error.message));
    }
  };

  return (
    <form className="auth-form"
      onSubmit={handleSubmit}
    >
      <h3>{mode === "login" ? "로그인" : "회원가입"}</h3>

      <input
        type="text"
        placeholder="아이디"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="password"
        placeholder="비밀번호"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {mode === "signup" && (
        <input
          type="text"
          placeholder="닉네임 (2~20자)"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
        />
      )}

      <button
        type="submit" className="primary"
      >
        {mode === "login" ? "로그인" : "가입하기"}
      </button>
      <button
        type="button"
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
      >
        {mode === "login" ? "회원가입으로" : "로그인으로"}
      </button>
    </form>
  );
}

export default AuthForm;