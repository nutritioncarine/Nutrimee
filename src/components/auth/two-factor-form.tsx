"use client";

import { useActionState } from "react";
import { verifyTwoFactorAction, setupTwoFactorAction, type ActionState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/auth/form-error";

export function TwoFactorForm({ mode }: { mode: "verify" | "setup" }) {
  const action = mode === "setup" ? setupTwoFactorAction : verifyTwoFactorAction;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});

  return (
    <form action={formAction} className="space-y-4">
      <FormError message={state.error} />
      <div className="space-y-2">
        <Label htmlFor="code">Code à 6 chiffres</Label>
        <Input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]*"
          maxLength={7}
          placeholder="123456"
          required
          autoFocus
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" name="trust" className="h-4 w-4 rounded border-input" />
        Faire confiance à cet ordinateur (30 jours)
      </label>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Vérification…" : mode === "setup" ? "Activer la 2FA" : "Vérifier"}
      </Button>
    </form>
  );
}
