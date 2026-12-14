import { useEffect, useRef, useState } from "react";
import { api } from "../api";

const message = (error) =>
  error instanceof TypeError ? "서버에 연결할 수 없습니다." : error.message;

export function useQuery(path) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api(path, "GET", undefined, signal).then(
      (data) => {
        if (!signal.aborted) setResult({ path, version, data });
      },
      (error) => {
        if (!signal.aborted)
          setResult({ path, version, error: message(error) });
      },
    );
    return () => controller.abort();
  }, [path, version]);
  const current = path === result.path && version === result.version;
  return {
    ...(current ? result : {}),
    loading: !current,
    reload: () => setVersion((v) => v + 1),
  };
}

export function useAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(task) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (err) {
      setError(message(err));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { busy, error, run };
}
