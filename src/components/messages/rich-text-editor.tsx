"use client";

import { useRef, useState } from "react";

const TEXT_COLORS = ["#111827", "#dc2626", "#0f9d6b", "#2563eb"];
const HILITE_COLORS = ["#fef08a", "#bbf7d0", "#fbcfe8", "#e5e7eb"];

// Éditeur enrichi léger (contentEditable + execCommand), sans dépendance.
export function RichTextEditor({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState("");

  const sync = () => setHtml(ref.current?.innerHTML ?? "");

  // onMouseDown + preventDefault : garde la sélection dans l'éditeur.
  const run = (command: string, value?: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.execCommand(command, false, value);
    ref.current?.focus();
    sync();
  };

  return (
    <div className="rounded-md border border-input">
      <div className="flex flex-wrap items-center gap-1 border-b border-input p-1.5">
        <button type="button" onMouseDown={run("bold")} className="h-7 w-7 rounded font-bold hover:bg-accent" title="Gras">B</button>
        <button type="button" onMouseDown={run("italic")} className="h-7 w-7 rounded italic hover:bg-accent" title="Italique">I</button>
        <button type="button" onMouseDown={run("underline")} className="h-7 w-7 rounded underline hover:bg-accent" title="Souligné">U</button>
        <span className="mx-1 h-5 w-px bg-border" />
        <span className="text-[11px] text-muted-foreground">Texte</span>
        {TEXT_COLORS.map((c) => (
          <button key={c} type="button" onMouseDown={run("foreColor", c)} title="Couleur du texte"
            className="h-5 w-5 rounded-full border border-border" style={{ backgroundColor: c }} />
        ))}
        <span className="mx-1 h-5 w-px bg-border" />
        <span className="text-[11px] text-muted-foreground">Surligner</span>
        {HILITE_COLORS.map((c) => (
          <button key={c} type="button" onMouseDown={run("hiliteColor", c)} title="Surlignage"
            className="h-5 w-5 rounded border border-border" style={{ backgroundColor: c }} />
        ))}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={sync}
        className="min-h-[110px] px-3 py-2 text-sm focus:outline-none"
        data-placeholder="Votre message…"
      />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
