import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Log in" };

type LoginPageProps = {
  searchParams: Promise<{ auth_error?: string | string[] }>;
};

async function LoginForm({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const oauthError = Array.isArray(params.auth_error)
    ? params.auth_error[0]
    : params.auth_error;
  return <AuthForm mode="login" oauthError={oauthError} />;
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <Suspense fallback={<AuthForm mode="login" />}>
      <LoginForm searchParams={props.searchParams} />
    </Suspense>
  );
}
