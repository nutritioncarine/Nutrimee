/**
 * Assainissement HTML minimal pour le contenu de messagerie (auteur = praticien,
 * utilisateur de confiance). Retire scripts, styles, iframes, gestionnaires
 * d'événements et URLs javascript:. Conserve la mise en forme de base.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return "";
  let out = html;
  // Balises dangereuses (avec leur contenu)
  out = out.replace(/<(script|style|iframe|object|embed|link|meta)[\s\S]*?<\/\1>/gi, "");
  out = out.replace(/<(script|style|iframe|object|embed|link|meta)[^>]*>/gi, "");
  // Attributs on* (onclick, onerror, …)
  out = out.replace(/\son\w+\s*=\s*"[^"]*"/gi, "");
  out = out.replace(/\son\w+\s*=\s*'[^']*'/gi, "");
  out = out.replace(/\son\w+\s*=\s*[^\s>]+/gi, "");
  // URLs javascript:
  out = out.replace(/(href|src)\s*=\s*"javascript:[^"]*"/gi, "");
  out = out.replace(/(href|src)\s*=\s*'javascript:[^']*'/gi, "");
  return out;
}

/** Longueur du texte visible (sans balises) — pour valider qu'un message n'est pas vide. */
export function htmlTextLength(html: string): number {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim().length;
}
