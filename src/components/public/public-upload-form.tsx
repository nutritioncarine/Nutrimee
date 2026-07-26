"use client";

import { useActionState } from "react";
import { clientUploadAction, type PublicUploadState } from "@/app/d/[token]/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormError } from "@/components/auth/form-error";

export function PublicUploadForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<PublicUploadState, FormData>(clientUploadAction, {});

  if (state.ok) {
    return (
      <p className="rounded-md bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
        Merci, votre document a bien été transmis. Vous pouvez fermer cette page.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormError message={state.error} />
      <label className="space-y-1 text-sm font-medium">
        Votre fichier (PDF, image ou Word — 10 Mo max)
        <Input name="file" type="file" required />
      </label>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Envoi…" : "Transmettre le document"}
      </Button>
    </form>
  );
}
