import { useState } from "react";
import { useAction } from "../hooks/useApi";
import { api } from "../api";

export default function AuthForm({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [notice, setNotice] = useState("");
  const action = useAction();
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    action.run(async () => {
      if (!signup) return onLogin(await api("/members/login", "POST", body));
      await api("/members/signup", "POST", body);
      form.reset();
      setSignup(false);
      setNotice("가입이 완료되었습니다. 로그인해주세요.");
    });
  }
  return (
    <form className="panel stack narrow" onSubmit={submit}>
      <h1>{signup ? "회원가입" : "로그인"}</h1>
      {notice && <p role="status">{notice}</p>}
      <label>
        아이디
        <input
          name="username"
          required
          autoComplete="username"
          placeholder="영문과 숫자 4~20자"
        />
      </label>
      <label>
        비밀번호
        <input
          name="password"
          required
          type="password"
          autoComplete={signup ? "new-password" : "current-password"}
          placeholder="8~64자"
        />
      </label>
      {signup && (
        <label>
          닉네임
          <input name="nickname" required minLength={2} maxLength={20} />
        </label>
      )}
      {action.error && <p role="alert">{action.error}</p>}
      <button className="primary" disabled={action.busy}>
        {signup ? "가입하기" : "로그인"}
      </button>
      <button
        type="button"
        disabled={action.busy}
        onClick={() => {
          setSignup(!signup);
          setNotice("");
        }}
      >
        {signup ? "로그인으로" : "회원가입"}
      </button>
    </form>
  );
}
