import type { Metadata } from "next";
import { Suspense } from "react";
import { PasswordRecoveryForm } from "@/components/password-recovery-form";

export const metadata: Metadata = { title: "Reset password" };

type ForgotPasswordPageProps = {
  searchParams: Promise<{ recovery_error?: string | string[] }>;
};

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  return (
    <Suspense fallback={<p role="status">Loading password recovery...</p>}>
      <ForgotPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ForgotPasswordContent({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;
  const recoveryError = Array.isArray(params.recovery_error)
    ? params.recovery_error[0]
    : params.recovery_error;
  return (
    <PasswordRecoveryForm
      mode="request"
      initialError={
        recoveryError === "recovery_failed"
          ? "That reset link could not be verified or has expired. Request a new link."
          : undefined
      }
    />
  );
}
