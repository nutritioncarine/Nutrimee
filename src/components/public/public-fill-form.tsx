"use client";

import { useActionState } from "react";
import { clientFillAction, type PublicFormState } from "@/app/f/[token]/actions";
import type { FormField } from "@/lib/forms/field-types";
import { FormFieldInput } from "@/components/forms/form-field-input";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/auth/form-error";

export function PublicFillForm({
  token,
  fields,
  answers,
}: {
  token: string;
  fields: FormField[];
  answers: Record<string, unknown>;
}) {
  const [state, action, pending] = useActionState<PublicFormState, FormData>(clientFillAction, {});

  if (state.ok) {
    return (
      <p className="rounded-md bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
        Merci, vos réponses ont bien été enregistrées. Vous pouvez fermer cette page.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      <FormError message={state.error} />
      {fields.map((f) => (
        <FormFieldInput key={f.id} field={f} value={answers[f.id]} />
      ))}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Envoi…" : "Envoyer mes réponses"}
      </Button>
    </form>
  );
}
