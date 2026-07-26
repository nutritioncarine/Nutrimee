"use client";

import { useActionState, useState } from "react";
import { uploadDocumentAction, type ActionState } from "@/app/(app)/clients/[id]/document-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { FormError } from "@/components/auth/form-error";

export function UploadDocumentDialog({ clientId }: { clientId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(uploadDocumentAction, {});

  return (
    <>
      <Button onClick={() => setOpen(true)}>+ Uploader un document</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Uploader un document"
        description="PDF, image ou document Word — 10 Mo maximum."
      >
        <form action={action} className="space-y-4">
          <input type="hidden" name="clientId" value={clientId} />
          <FormError message={state.error} />
          {state.ok ? <p className="text-sm font-medium text-primary">Document ajouté ✓</p> : null}
          <label className="space-y-1 text-sm font-medium">
            Intitulé
            <Input name="title" placeholder="ex. Bilan sanguin" required />
          </label>
          <label className="space-y-1 text-sm font-medium">
            Type
            <Select name="kind" defaultValue="OTHER">
              <option value="IDENTITY">Pièce d&apos;identité</option>
              <option value="OTHER">Autre</option>
            </Select>
          </label>
          <label className="space-y-1 text-sm font-medium">
            Fichier
            <Input name="file" type="file" required />
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Envoi…" : "Uploader"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
