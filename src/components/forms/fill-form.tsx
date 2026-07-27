"use client";

import { useActionState } from "react";
import { saveInstanceAction, type FormActionState } from "@/app/(app)/clients/[id]/form-actions";
import type { FormField } from "@/lib/forms/field-types";
import { FormFieldInput } from "@/components/forms/form-field-input";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/auth/form-error";

export function FillForm({
  clientId,
  instanceId,
  fields,
  answers,
}: {
  clientId: string;
  instanceId: string;
  fields: FormField[];
  answers: Record<string, unknown>;
}) {
  const [state, action, pending] = useActionState<FormActionState, FormData>(saveInstanceAction, {});

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="clientId" value={clientId} />
      <input type="hidden" name="instanceId" value={instanceId} />

      <FormError message={state.error} />
      {state.ok ? (
        <p className="rounded-md bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
          {state.completed
            ? "Formulaire enregistré et marqué comme rempli ✓"
            : "Brouillon enregistré ✓"}
        </p>
      ) : null}

      {fields.map((f) => (
        <FormFieldInput key={f.id} field={f} value={answers[f.id]} />
      ))}

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="submit" name="complete" value="0" variant="outline" disabled={pending}>
          {pending ? "…" : "Enregistrer le brouillon"}
        </Button>
        <Button type="submit" name="complete" value="1" disabled={pending}>
          {pending ? "…" : "Enregistrer & marquer rempli"}
        </Button>
      </div>
    </form>
  );
}
