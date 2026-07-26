"use client";

import { useActionState, useRef, useEffect } from "react";
import { sendMessageAction, type ActionState } from "@/app/(app)/clients/[id]/message-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/components/auth/form-error";

export function MessageComposer({ clientId }: { clientId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(sendMessageAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <input type="hidden" name="clientId" value={clientId} />
      <FormError message={state.error} />
      <Textarea name="body" placeholder="Votre message au client…" required rows={3} />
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
