"use client";

import { useActionState } from "react";
import { submitVerificationAction, type ActionState } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormError } from "@/components/auth/form-error";

export function VerificationForm({ defaultSiret }: { defaultSiret: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(submitVerificationAction, {});

  return (
    <form action={action} className="space-y-4">
      <FormError message={state.error} />
      {state.ok ? (
        <p className="text-sm font-medium text-primary">Justificatifs envoyés ✓ — statut mis à jour.</p>
      ) : null}
      <label className="space-y-1 text-sm font-medium">
        SIRET (14 chiffres)
        <Input name="siret" defaultValue={defaultSiret} inputMode="numeric" placeholder="12345678901234" />
      </label>
      <label className="space-y-1 text-sm font-medium">
        Pièce d&apos;identité (PDF ou image)
        <Input name="identity" type="file" required />
      </label>
      <label className="space-y-1 text-sm font-medium">
        Diplôme / certification (PDF ou image)
        <Input name="diploma" type="file" required />
      </label>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Envoi…" : "Soumettre pour validation"}
        </Button>
      </div>
    </form>
  );
}
