"use client";

export interface ChartMeasure {
  measuredAt: string; // ISO
  weightKg: number | null;
  fatMassKg: number | null;
  leanMassKg: number | null;
}

const SERIES = [
  { key: "weightKg", label: "Poids", color: "#0f9d6b" },
  { key: "fatMassKg", label: "Masse grasse", color: "#e0a106" },
  { key: "leanMassKg", label: "Masse maigre", color: "#2563eb" },
] as const;

const W = 600;
const H = 240;
const P = 32; // padding

export function MeasuresChart({ measures }: { measures: ChartMeasure[] }) {
  // Ordre chronologique croissant pour le tracé.
  const data = [...measures].sort((a, b) => +new Date(a.measuredAt) - +new Date(b.measuredAt));

  const values = data.flatMap((m) =>
    SERIES.map((s) => m[s.key]).filter((v): v is number => v != null),
  );
  if (data.length < 2 || values.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
        Ajoutez au moins deux mesures pour afficher les courbes.
      </p>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const x = (i: number) => P + (i * (W - 2 * P)) / (data.length - 1);
  const y = (v: number) => H - P - ((v - min) / span) * (H - 2 * P);

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Courbes de suivi">
        {/* Axes simples */}
        <line x1={P} y1={H - P} x2={W - P} y2={H - P} stroke="currentColor" className="text-border" />
        <line x1={P} y1={P} x2={P} y2={H - P} stroke="currentColor" className="text-border" />
        {SERIES.map((s) => {
          const pts = data
            .map((m, i) => ({ i, v: m[s.key] }))
            .filter((p): p is { i: number; v: number } => p.v != null);
          if (pts.length < 2) return null;
          const d = pts.map((p, k) => `${k === 0 ? "M" : "L"} ${x(p.i)} ${y(p.v)}`).join(" ");
          return (
            <g key={s.key}>
              <path d={d} fill="none" stroke={s.color} strokeWidth={2} />
              {pts.map((p) => (
                <circle key={p.i} cx={x(p.i)} cy={y(p.v)} r={2.5} fill={s.color} />
              ))}
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap gap-4 text-xs">
        {SERIES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
