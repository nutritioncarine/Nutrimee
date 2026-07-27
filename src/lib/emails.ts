import "server-only";
import { mailer } from "@/lib/mailer";
import { serverEnv } from "@/lib/env";

function layout(title: string, body: string): string {
  return `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto">
    <h2 style="color:#0f9d6b">${title}</h2>
    ${body}
    <hr style="border:none;border-top:1px solid #eee;margin:24px 0"/>
    <p style="color:#888;font-size:12px">Nutrimee — pour toute question, contactez directement votre praticien.</p>
  </div>`;
}

export function appUrl(path: string): string {
  const base = serverEnv().APP_URL.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function sendDocumentRequest(opts: {
  to: string;
  clientName: string;
  documentTitle: string;
  url: string;
}): Promise<void> {
  await mailer().send({
    to: opts.to,
    subject: `Document demandé : ${opts.documentTitle}`,
    html: layout(
      "Un document vous est demandé",
      `<p>Bonjour ${opts.clientName},</p>
       <p>Votre praticien vous demande de transmettre : <strong>${opts.documentTitle}</strong>.</p>
       <p><a href="${opts.url}" style="background:#0f9d6b;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Transmettre le document</a></p>
       <p style="color:#888;font-size:13px">Ce lien est personnel et expire prochainement.</p>`,
    ),
  });
}

export async function sendFormShare(opts: {
  to: string;
  clientName: string;
  formTitle: string;
  url: string;
}): Promise<void> {
  await mailer().send({
    to: opts.to,
    subject: `Formulaire à remplir : ${opts.formTitle}`,
    html: layout(
      "Un formulaire à remplir",
      `<p>Bonjour ${opts.clientName},</p>
       <p>Merci de remplir le formulaire <strong>${opts.formTitle}</strong> en amont de votre consultation.</p>
       <p><a href="${opts.url}" style="background:#0f9d6b;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Remplir le formulaire</a></p>`,
    ),
  });
}

export async function sendAppointmentReminder(opts: {
  to: string;
  bcc?: string;
  clientName: string;
  dateStr: string;
  topics?: string | null;
}): Promise<void> {
  await mailer().send({
    to: opts.to,
    bcc: opts.bcc,
    subject: "Rappel : reprendre rendez-vous",
    html: layout(
      "Il est temps de reprendre rendez-vous",
      `<p>Bonjour ${opts.clientName},</p>
       <p>Votre prochain rendez-vous est prévu autour du <strong>${opts.dateStr}</strong>. Pensez à le confirmer avec votre praticien.</p>
       ${opts.topics ? `<p><strong>À voir ensemble :</strong> ${opts.topics}</p>` : ""}`,
    ),
  });
}

export async function sendNewMessage(opts: {
  to: string;
  clientName: string;
  practitionerName: string;
  body?: string;
  cc?: string;
}): Promise<void> {
  await mailer().send({
    to: opts.to,
    cc: opts.cc,
    subject: "Nouveau message de votre praticien",
    html: layout(
      "Vous avez un nouveau message",
      `<p>Bonjour ${opts.clientName},</p>
       <p>${opts.practitionerName} vous a envoyé un message :</p>
       ${opts.body ? `<blockquote style="border-left:3px solid #0f9d6b;padding-left:12px;color:#333">${opts.body}</blockquote>` : ""}`,
    ),
  });
}
