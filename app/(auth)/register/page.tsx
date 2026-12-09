"use client";
import Link from "next/link";
import { useActionState } from "react";
import { registerAction, type FormState } from "../actions";
import { AuthCard, Field, Notice, SubmitButton } from "../AuthCard";

export default function RegisterPage() {
  const [state, action, pending] = useActionState<FormState, FormData>(registerAction, {});

  return (
    <AuthCard
      title="Đăng ký"
      subtitle="Tạo tài khoản — quản trị viên sẽ xác nhận trước khi bạn đăng nhập."
      footer={
        <>
          Đã có tài khoản?{" "}
          <Link href="/login" className="text-text border-b border-text pb-0.5">Đăng nhập</Link>
        </>
      }
    >
      {state.success ? (
        <div className="space-y-5">
          <Notice kind="success">{state.success}</Notice>
          <Link
            href="/login"
            className="block text-center w-full bg-text text-surface text-xs tracking-[0.15em] uppercase py-3 hover:bg-muted transition-colors"
          >
            Đến trang đăng nhập
          </Link>
        </div>
      ) : (
        <form action={action} className="space-y-4">
          {state.error && <Notice kind="error">{state.error}</Notice>}
          <Field label="Họ tên" name="name" autoComplete="name" required minLength={2} />
          <Field label="Email" name="email" type="email" autoComplete="email" required />
          <Field label="Mật khẩu" name="password" type="password" autoComplete="new-password" required minLength={8} />
          <Field label="Nhập lại mật khẩu" name="confirm" type="password" autoComplete="new-password" required minLength={8} />
          <SubmitButton pending={pending}>Tạo tài khoản</SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
