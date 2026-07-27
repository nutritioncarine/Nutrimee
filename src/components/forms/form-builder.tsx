"use client";

import { useActionState, useState } from "react";
import { updateTemplateAction, type ActionState } from "@/app/(app)/library/actions";
import type { FieldType, FormField } from "@/lib/forms/field-types";
import { FIELD_TYPE_LABELS, FIELD_TYPES, CHOICE_TYPES } from "@/lib/forms/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { FormError } from "@/components/auth/form-error";
import { FormFieldInput } from "@/components/forms/form-field-input";

interface Props {
  templateId: string;
  title: string;
  description: string;
  initialFields: FormField[];
}

function uid() {
  return crypto.randomUUID();
}

export function FormBuilder({ templateId, title, description, initialFields }: Props) {
  const [fields, setFields] = useState<FormField[]>(
    initialFields.length ? initialFields : [{ id: uid(), type: "SHORT_TEXT", label: "", required: false }],
  );
  const [state, action, pending] = useActionState<ActionState, FormData>(updateTemplateAction, {});

  function patch(i: number, p: Partial<FormField>) {
    setFields((f) => f.map((x, k) => (k === i ? { ...x, ...p } : x)));
  }
  function add() {
    setFields((f) => [...f, { id: uid(), type: "SHORT_TEXT", label: "", required: false }]);
  }
  function remove(i: number) {
    setFields((f) => f.filter((_, k) => k !== i));
  }
  function move(i: number, dir: -1 | 1) {
    setFields((f) => {
      const j = i + dir;
      if (j < 0 || j >= f.length) return f;
      const copy = [...f];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  }

  // Nettoyage au moment de l'envoi (les options peuvent contenir des lignes vides
  // pendant la saisie ; on les retire seulement ici).
  const cleanedFields = fields.map((f) => ({
    ...f,
    options: f.options ? f.options.map((o) => o.trim()).filter(Boolean) : undefined,
  }));

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="templateId" value={templateId} />
      <input type="hidden" name="fields" value={JSON.stringify(cleanedFields)} />

      <FormError message={state.error} />
      {state.ok ? <p className="text-sm font-medium text-primary">Modèle enregistré ✓</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-medium">
          Titre du modèle
          <Input name="title" defaultValue={title} required />
        </label>
        <label className="space-y-1 text-sm font-medium">
          Description (facultatif)
          <Input name="description" defaultValue={description} />
        </label>
      </div>

      <div className="space-y-3">
        {fields.map((field, i) => (
          <Card key={field.id}>
            <CardContent className="space-y-3 pt-6">
              <div className="flex items-start gap-3">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs font-medium">
                    Type
                    <Select
                      value={field.type}
                      onChange={(e) => patch(i, { type: e.target.value as FieldType })}
                    >
                      {FIELD_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {FIELD_TYPE_LABELS[t]}
                        </option>
                      ))}
                    </Select>
                  </label>
                  <label className="space-y-1 text-xs font-medium">
                    Libellé
                    <Input value={field.label} onChange={(e) => patch(i, { label: e.target.value })} />
                  </label>
                </div>
                <div className="flex flex-col gap-1 pt-5 text-xs text-muted-foreground">
                  <button type="button" onClick={() => move(i, -1)} aria-label="Monter">↑</button>
                  <button type="button" onClick={() => move(i, 1)} aria-label="Descendre">↓</button>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="hover:text-destructive"
                    aria-label="Supprimer le champ"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {CHOICE_TYPES.includes(field.type) ? (
                <label className="space-y-1 text-xs font-medium">
                  Options (une par ligne)
                  <Textarea
                    value={(field.options ?? []).join("\n")}
                    onChange={(e) => patch(i, { options: e.target.value.split("\n") })}
                    placeholder={"Option 1\nOption 2"}
                    rows={4}
                  />
                </label>
              ) : null}

              {field.type === "SCALE" ? (
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 text-xs font-medium">
                    Min
                    <Input
                      type="number"
                      value={field.min ?? 0}
                      onChange={(e) => patch(i, { min: Number(e.target.value) })}
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium">
                    Max
                    <Input
                      type="number"
                      value={field.max ?? 10}
                      onChange={(e) => patch(i, { max: Number(e.target.value) })}
                    />
                  </label>
                </div>
              ) : null}

              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={!!field.required}
                  onChange={(e) => patch(i, { required: e.target.checked })}
                  className="h-4 w-4 rounded border-input"
                />
                Champ obligatoire
              </label>

              {/* Aperçu du champ tel qu'il apparaîtra (désactivé, non soumis). */}
              <div className="rounded-md border border-dashed border-border bg-muted/30 p-3">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Aperçu
                </p>
                <fieldset disabled className="pointer-events-none">
                  <FormFieldInput
                    field={{
                      ...field,
                      label: field.label || "(sans libellé)",
                      options: field.options?.map((o) => o.trim()).filter(Boolean),
                    }}
                    value={undefined}
                  />
                </fieldset>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" onClick={add}>
          + Ajouter un champ
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer le modèle"}
        </Button>
      </div>
    </form>
  );
}
