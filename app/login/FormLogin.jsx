"use client";

import { useActionState } from "react";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";
import { loginPengguna } from "@/app/actions/auth";

const stateAwal = { error: null, email: "" };

export default function FormLogin({ pesanInfo = null }) {
  const [state, formAction, sedangMemproses] = useActionState(loginPengguna, stateAwal);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {pesanInfo && !state?.error && (
        <p
          role="status"
          className="rounded-lg border border-utama bg-permukaan px-3 py-2 text-sm text-utama"
        >
          {pesanInfo}
        </p>
      )}
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state?.email ?? ""}
        required
      />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      {state?.error && (
        <p
          role="alert"
          className="rounded-lg border border-bahaya bg-permukaan px-3 py-2 text-sm text-bahaya"
        >
          {state.error}
        </p>
      )}
      <Tombol type="submit" disabled={sedangMemproses}>
        {sedangMemproses ? "Memproses..." : "Masuk"}
      </Tombol>
    </form>
  );
}
