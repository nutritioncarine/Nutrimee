"use client";

import { useActionState, useState } from "react";
import { createResourceAction, type ActionState } from "@/app/(app)/library/resource-actions";
import { RESOURCE_TYPES, RESOURCE_TYPE_LABEL } from "@/lib/resources/display";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { FormError } from "@/components/auth/form-error";

export function AddResourceDialog() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(createResourceAction, {});

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>+ Ajouter une ressource</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nouvelle ressource"
        description="Une fiche à joindre à vos messages (recette, information, conseils…). PDF, image ou Word, 10 Mo max."
      >
        <form action={action} className="space-y-4">
          <FormError message={state.error} />
          {state.ok ? <p className="text-sm font-medium text-primary">Ressource ajoutée ✓</p> : null}
          <label className="space-y-1 text-sm font-medium">
            Titre
            <Input name="title" placeholder="ex. Smoothie anti-inflammatoire" required />
          </label>
          <label className="space-y-1 text-sm font-medium">
            Type
            <Select name="type" defaultValue="RECIPE">
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>{RESOURCE_TYPE_LABEL[t]}</option>
              ))}
            </Select>
          </label>
          <label className="space-y-1 text-sm font-medium">
            Fichier
            <Input name="file" type="file" required />
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Fermer</Button>
            <Button type="submit" disabled={pending}>{pending ? "Envoi…" : "Ajouter"}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
