"use client";

import { useActionState, useState } from "react";
import { requestDocumentAction, type ActionState } from "@/app/(app)/clients/[id]/document-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { FormError } from "@/components/auth/form-error";

const TYPES = ["Carte d'identité", "Bilan sanguin", "Imagerie médicale", "Autre"];

export function RequestDocumentDialog({ clientId }: { clientId: string }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState(TYPES[0]);
  const [custom, setCustom] = useState("");
  const [state, action, pending] = useActionState<ActionState, FormData>(requestDocumentAction, {});

  const title = type === "Autre" ? custom : type;
  const kind = type === "Carte d'identité" ? "IDENTITY" : "OTHER";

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
          <input type="hidden" name="title" value={title} />
          <input type="hidden" name="kind" value={kind} />
          <FormError message={state.error} />
          {state.ok ? <p className="text-sm font-medium text-primary">Demande envoyée ✓</p> : null}
          <label className="space-y-1 text-sm font-medium">
            Type de document
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </label>
          {type === "Autre" ? (
            <label className="space-y-1 text-sm font-medium">
              Précisez
              <Input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="ex. Ordonnance" required />
            </label>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Fermer
            </Button>
            <Button type="submit" disabled={pending || !title}>
              {pending ? "Envoi…" : "Envoyer la demande"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
