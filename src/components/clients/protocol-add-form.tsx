"use client";

import { useActionState } from "react";
import { addProtocolLineAction, type ActionState } from "@/app/(app)/clients/[id]/tracking-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormError } from "@/components/auth/form-error";

export function ProtocolAddForm({ clientId }: { clientId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(addProtocolLineAction, {});

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Ajouter un complément</CardTitle>
        {state.ok ? <span className="text-xs font-medium text-primary">Ajouté ✓</span> : null}
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-3">
          <input type="hidden" name="clientId" value={clientId} />
          <FormError message={state.error} />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium">
              Complément *
              <Input name="supplement" required placeholder="ex. Magnésium bisglycinate" />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Marque
              <Input name="brand" />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Posologie
              <Input name="dosage" placeholder="ex. 300 mg/jour" />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Objectif
              <Input name="goal" placeholder="ex. Gestion du stress" />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Date de début
              <Input name="startDate" type="date" />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Date de fin (vide = en cours)
              <Input name="endDate" type="date" />
            </label>
          </div>
          <label className="space-y-1 text-xs font-medium">
            Note (pourquoi prescrit, effets attendus…)
            <Textarea name="notes" rows={3} placeholder="Ex. Prescrit pour soutenir le sommeil ; effets attendus : endormissement plus rapide sous 2–3 semaines." />
          </label>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Ajout…" : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
