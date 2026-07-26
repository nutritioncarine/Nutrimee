"use client";

import { useState } from "react";
import { createInstanceAction } from "@/app/(app)/clients/[id]/form-actions";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";

export interface TemplateOption {
  id: string;
  title: string;
  standard: boolean;
}

export function NewInstanceDialog({
  clientId,
  templates,
}: {
  clientId: string;
  templates: TemplateOption[];
}) {
  const [open, setOpen] = useState(false);
  const personal = templates.filter((t) => !t.standard);
  const standard = templates.filter((t) => t.standard);

  return (
    <>
      <Button onClick={() => setOpen(true)}>+ Créer un formulaire</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nouveau formulaire"
        description="Choisissez un modèle personnel ou standard."
      >
        <form action={createInstanceAction} className="space-y-4">
          <input type="hidden" name="clientId" value={clientId} />
          <Select name="templateId" required defaultValue="">
            <option value="" disabled>
              — Choisir un modèle —
            </option>
            {personal.length > 0 ? (
              <optgroup label="Mes modèles">
                {personal.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </optgroup>
            ) : null}
            {standard.length > 0 ? (
              <optgroup label="Bibliothèque standard">
                {standard.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </optgroup>
            ) : null}
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit">Créer</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
