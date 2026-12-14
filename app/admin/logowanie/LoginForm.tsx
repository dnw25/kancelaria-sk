"use client";

import { useActionState } from "react";
import { Button, Field } from "@/components/ui";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { step: "password" });
  return (
    <form action={action} className="flex flex-col gap-6">
      {state.error && <p role="alert" className="text-error">{state.error}</p>}
      {state.step === "password" ? (
        <>
          <Field id="email" name="email" type="email" label="E-mail" autoComplete="username" required />
          <Field id="password" name="password" type="password" label="Hasło" autoComplete="current-password" required />
        </>
      ) : (
        <>
          {state.step === "enroll" && (
            <div className="flex flex-col gap-3">
              <p>Logowanie wymaga kodu z aplikacji uwierzytelniającej (np. Google Authenticator). Zeskanuj kod QR:</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={state.qr} alt="Kod QR do aplikacji uwierzytelniającej" width={180} height={180} />
              <p className="text-sm text-text-3">Lub wpisz klucz ręcznie: <code className="break-all">{state.secret}</code></p>
            </div>
          )}
          <Field id="code" name="code" label="Kod z aplikacji (6 cyfr)" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required autoFocus />
        </>
      )}
      <Button type="submit" disabled={pending} className="self-start">{state.step === "password" ? "Dalej" : "Zaloguj"}</Button>
    </form>
  );
}
