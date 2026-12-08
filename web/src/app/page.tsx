"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// 静态导出没有服务端重定向，用客户端跳转把 / 送到主界面。
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);
  return (
    <div style={{ padding: 32, fontFamily: "ui-monospace, monospace", color: "#94a3b8" }}>
      正在进入 雷神 控制台…
    </div>
  );
}