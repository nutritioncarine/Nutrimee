"use client";

import { useActionState } from "react";
import {
  addMeasureAction,
  deleteMeasureAction,
  type ActionState,
} from "@/app/(app)/clients/[id]/tracking-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormError } from "@/components/auth/form-error";
import { MeasuresChart, type ChartMeasure } from "@/components/clients/measures-chart";

export interface MeasureRow extends ChartMeasure {
  id: string;
  waistCm: number | null;
  bmi: number | null;
}

function fmt(v: number | null) {
  return v == null ? "—" : String(v);
}

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat("fr-FR").format(new Date(iso));
}

export function TrackingBlock({ clientId, measures }: { clientId: string; measures: MeasureRow[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(addMeasureAction, {});
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Suivi & évolution</CardTitle>
        {state.ok ? <span className="text-xs font-medium text-primary">Ajouté ✓</span> : null}
      </CardHeader>
      <CardContent className="space-y-6">
        <MeasuresChart measures={measures} />

        {/* Formulaire d'ajout d'une mesure */}
        <form action={action} className="space-y-3">
          <input type="hidden" name="clientId" value={clientId} />
          <FormError message={state.error} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <label className="space-y-1 text-xs font-medium">
              Date
              <Input name="measuredAt" type="date" defaultValue={today} required />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Poids (kg)
              <Input name="weightKg" type="number" step="0.1" />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Masse grasse (kg)
              <Input name="fatMassKg" type="number" step="0.1" />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Masse maigre (kg)
              <Input name="leanMassKg" type="number" step="0.1" />
            </label>
            <label className="space-y-1 text-xs font-medium">
              Tour de taille (cm)
              <Input name="waistCm" type="number" step="0.1" />
            </label>
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Ajout…" : "Ajouter la mesure"}
            </Button>
          </div>
        </form>

        {/* Historique des mesures */}
        {measures.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-left text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Poids</th>
                  <th className="py-2 pr-4 font-medium">MG</th>
                  <th className="py-2 pr-4 font-medium">MM</th>
                  <th className="py-2 pr-4 font-medium">Taille</th>
                  <th className="py-2 pr-4 font-medium">IMC</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {measures.map((m) => (
                  <tr key={m.id} className="border-b border-border last:border-0">
                    <td className="py-2 pr-4">{fmtDate(m.measuredAt)}</td>
                    <td className="py-2 pr-4">{fmt(m.weightKg)}</td>
                    <td className="py-2 pr-4">{fmt(m.fatMassKg)}</td>
                    <td className="py-2 pr-4">{fmt(m.leanMassKg)}</td>
                    <td className="py-2 pr-4">{fmt(m.waistCm)}</td>
                    <td className="py-2 pr-4">{fmt(m.bmi)}</td>
                    <td className="py-2 text-right">
                      <form action={deleteMeasureAction}>
                        <input type="hidden" name="measureId" value={m.id} />
                        <input type="hidden" name="clientId" value={clientId} />
                        <button
                          type="submit"
                          className="text-xs text-muted-foreground hover:text-destructive"
                          aria-label="Supprimer la mesure"
                        >
                          Supprimer
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
