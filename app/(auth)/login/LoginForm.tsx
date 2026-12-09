"use client";
import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type FormState } from "../actions";
import { AuthCard, Field, Notice, SubmitButton } from "../AuthCard";

export default function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});

  return (
    <AuthCard
      title="Đăng nhập"
      footer={
        <>
          Chưa có tài khoản?{" "}
          <Link href="/register" className="text-text border-b border-text pb-0.5">Đăng ký</Link>
        </>
      }
    >
      <form action={action} className="space-y-4">
        {state.error && <Notice kind="error">{state.error}</Notice>}
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Mật khẩu" name="password" type="password" autoComplete="current-password" required />
        <SubmitButton pending={pending}>Đăng nhập</SubmitButton>
      </form>
    </AuthCard>
  );
}
