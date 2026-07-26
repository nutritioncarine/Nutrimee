"use client";

import { useActionState, useState } from "react";
import { requestDocumentAction, type ActionState } from "@/app/(app)/clients/[id]/document-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { FormError } from "@/components/auth/form-error";

export function RequestDocumentDialog({ clientId }: { clientId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(requestDocumentAction, {});

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Demander un document
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Demander un document"
        description="Un email avec un lien sécurisé est envoyé au client."
      >
        <form action={action} className="space-y-4">
          <input type="hidden" name="clientId" value={clientId} />
          <FormError message={state.error} />
          {state.ok ? <p className="text-sm font-medium text-primary">Demande envoyée ✓</p> : null}
          <label className="space-y-1 text-sm font-medium">
            Intitulé du document
            <Input name="title" placeholder="ex. Carte d'identité" required />
          </label>
          <label className="space-y-1 text-sm font-medium">
            Type
            <Select name="kind" defaultValue="OTHER">
              <option value="IDENTITY">Pièce d&apos;identité</option>
              <option value="OTHER">Autre</option>
            </Select>
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Fermer
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Envoi…" : "Envoyer la demande"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
