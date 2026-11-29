import { useEffect, useState } from "react";
import { api } from "./api/client";

export default function App() {
  const [status, setStatus] = useState('확인중...');

  useEffect(() => {
    api.get('/health')
    .then((res) =>
    setStatus(res.data.status))
    .catch(() => setStatus('연결 실패'));
  }, []);

  return <h1>서버상태: {status}</h1>
}