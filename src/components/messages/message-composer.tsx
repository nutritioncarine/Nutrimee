"use client";

import { useActionState, useRef, useEffect } from "react";
import { sendMessageAction, type ActionState } from "@/app/(app)/clients/[id]/message-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/components/auth/form-error";

export interface AttachOption {
  id: string;
  title: string;
}

export function MessageComposer({
  clientId,
  documents,
}: {
  clientId: string;
  documents: AttachOption[];
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(sendMessageAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <input type="hidden" name="clientId" value={clientId} />
      <FormError message={state.error} />
      {state.ok ? <p className="text-sm font-medium text-primary">Message envoyé ✓</p> : null}

      <Textarea name="body" placeholder="Votre message au client…" required rows={4} />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium">
          Mettre quelqu&apos;un en copie (Cc) — facultatif
          <Input name="cc" type="email" placeholder="email@exemple.com" />
        </label>
        <label className="space-y-1 text-xs font-medium">
          Pièce jointe (un document du client) — facultatif
          <Select name="documentId" defaultValue="">
            <option value="">Aucune</option>
            {documents.map((d) => (
              <option key={d.id} value={d.id}>{d.title}</option>
            ))}
          </Select>
        </label>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Messagerie à sens unique — le client reçoit une notification par email.
        </p>
        <Button type="submit" disabled={pending}>
          {pending ? "Envoi…" : "Envoyer"}
        </Button>
      </div>
    </form>
  );
}
