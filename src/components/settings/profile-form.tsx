"use client";

import { useActionState } from "react";
import { updateProfileAction, type ActionState } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/components/auth/form-error";

export interface ProfileDefaults {
  profession: string;
  specialties: string;
  bio: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  listedInDirectory: boolean;
}

export function ProfileForm({ defaults }: { defaults: ProfileDefaults }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(updateProfileAction, {});

  return (
    <form action={action} className="space-y-4">
      <FormError message={state.error} />
      {state.ok ? <p className="text-sm font-medium text-primary">Profil enregistré ✓</p> : null}

      <label className="space-y-1 text-sm font-medium">
        Profession / spécialité
        <Input name="profession" defaultValue={defaults.profession} placeholder="ex. Naturopathe" />
      </label>
      <label className="space-y-1 text-sm font-medium">
        Spécialités (séparées par des virgules)
        <Input name="specialties" defaultValue={defaults.specialties} />
      </label>
      <label className="space-y-1 text-sm font-medium">
        Présentation
        <Textarea name="bio" defaultValue={defaults.bio} rows={4} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-sm font-medium">
          Ville
          <Input name="city" defaultValue={defaults.city} />
        </label>
        <label className="space-y-1 text-sm font-medium">
          Code postal
          <Input name="postalCode" defaultValue={defaults.postalCode} />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-sm font-medium">
          Pays
          <Input name="country" defaultValue={defaults.country} />
        </label>
        <label className="space-y-1 text-sm font-medium">
          Téléphone
          <Input name="phone" defaultValue={defaults.phone} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="listedInDirectory"
          defaultChecked={defaults.listedInDirectory}
          className="h-4 w-4 rounded border-input"
        />
        Apparaître dans l&apos;annuaire public
      </label>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
