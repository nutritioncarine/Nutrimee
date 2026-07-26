import type { FormField } from "@/lib/forms/field-types";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/** Rendu d'un champ de formulaire (remplissage praticien). */
export function FormFieldInput({ field, value }: { field: FormField; value: unknown }) {
  const name = `f_${field.id}`;
  const str = typeof value === "string" ? value : "";
  const arr = Array.isArray(value) ? (value as string[]) : [];

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {field.label}
        {field.required ? <span className="text-destructive"> *</span> : null}
      </label>
      {field.help ? <p className="text-xs text-muted-foreground">{field.help}</p> : null}

      {field.type === "SHORT_TEXT" ? (
        <Input id={name} name={name} defaultValue={str} required={field.required} />
      ) : null}

      {field.type === "LONG_TEXT" ? (
        <Textarea id={name} name={name} defaultValue={str} required={field.required} />
      ) : null}

      {field.type === "DATE" ? (
        <Input id={name} name={name} type="date" defaultValue={str} required={field.required} />
      ) : null}

      {field.type === "SCALE" ? (
        <Input
          id={name}
          name={name}
          type="number"
          min={field.min ?? 0}
          max={field.max ?? 10}
          defaultValue={str}
          required={field.required}
        />
      ) : null}

      {field.type === "CHECKBOX" ? (
        <label className="flex items-center gap-2 text-sm">
          <input
            id={name}
            name={name}
            type="checkbox"
            defaultChecked={value === true}
            className="h-4 w-4 rounded border-input"
          />
          Oui
        </label>
      ) : null}

      {field.type === "SINGLE_CHOICE" ? (
        <div className="space-y-1">
          {(field.options ?? []).map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-sm">
              <input type="radio" name={name} value={opt} defaultChecked={str === opt} className="h-4 w-4" />
              {opt}
            </label>
          ))}
        </div>
      ) : null}

      {field.type === "MULTI_CHOICE" ? (
        <div className="space-y-1">
          {(field.options ?? []).map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name={name}
                value={opt}
                defaultChecked={arr.includes(opt)}
                className="h-4 w-4 rounded border-input"
              />
              {opt}
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}
