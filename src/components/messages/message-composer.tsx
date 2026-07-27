"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { sendMessageAction, type ActionState } from "@/app/(app)/clients/[id]/message-actions";
import { RESOURCE_TYPE_LABEL } from "@/lib/resources/display";
import type { ResourceType } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RichTextEditor } from "@/components/messages/rich-text-editor";
import { FormError } from "@/components/auth/form-error";

export interface ResourceOption {
  id: string;
  title: string;
  type: ResourceType;
}

export function MessageComposer({
  clientId,
  resources,
}: {
  clientId: string;
  resources: ResourceOption[];
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(sendMessageAction, {});
  const [attach, setAttach] = useState<"none" | "pc" | "library">("none");
  const [editorKey, setEditorKey] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  // Après un envoi réussi : vide le formulaire et remonte l'éditeur.
  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setAttach("none");
      setEditorKey((k) => k + 1);
    }
  }, [state.ok]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <input type="hidden" name="clientId" value={clientId} />
      <FormError message={state.error} />
      {state.ok ? <p className="text-sm font-medium text-primary">Message envoyé ✓</p> : null}

      <RichTextEditor key={editorKey} name="body" />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium">
          Mettre quelqu&apos;un en copie (Cc) — facultatif
          <Input name="cc" type="email" placeholder="email@exemple.com" />
        </label>
        <label className="space-y-1 text-xs font-medium">
          Pièce jointe — facultatif
          <Select value={attach} onChange={(e) => setAttach(e.target.value as typeof attach)}>
            <option value="none">Aucune</option>
            <option value="pc">Depuis mon ordinateur</option>
            <option value="library">Depuis ma bibliothèque</option>
          </Select>
        </label>
      </div>

      {attach === "pc" ? (
        <label className="space-y-1 text-xs font-medium">
          Fichier (PDF, image ou Word — 10 Mo max)
          <Input name="file" type="file" />
        </label>
      ) : null}

      {attach === "library" ? (
        <label className="space-y-1 text-xs font-medium">
          Ressource de la bibliothèque
          <Select name="resourceId" defaultValue="">
            <option value="">— Choisir —</option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>
                {RESOURCE_TYPE_LABEL[r.type]} · {r.title}
              </option>
            ))}
          </Select>
        </label>
      ) : null}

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
