"use client";

import { useActionState, useState } from "react";
import { createClientAction, type ActionState } from "@/app/(app)/clients/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { FormError } from "@/components/auth/form-error";

export function NewClientDialog() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(createClientAction, {});

  return (
    <>
      <Button onClick={() => setOpen(true)}>+ Ajouter un client</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nouveau client"
        description="Seuls le nom, le prénom et l'email sont obligatoires."
      >
        <form action={action} className="space-y-4">
          <FormError message={state.error} />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="firstName">Prénom</Label>
              <Input id="firstName" name="firstName" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Nom</Label>
              <Input id="lastName" name="lastName" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Création…" : "Créer"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
