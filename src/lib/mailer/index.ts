import { serverEnv } from "@/lib/env";

/**
 * Abstraction d'envoi d'emails transactionnels.
 * Dev : driver "console" (log). Prod : driver "smtp" → SMTP OVH.
 * Emails V1 : liens magiques client, demandes de documents, rappels RDV (J-14).
 * Fonctionne depuis n'importe quel host (voir CLAUDE.md §6.1).
 */
export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
  cc?: string; // copie visible
  bcc?: string; // ex. praticien en Cci sur le rappel RDV
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

class ConsoleMailer implements Mailer {
  async send(message: MailMessage): Promise<void> {
    // eslint-disable-next-line no-console
    console.info(
      `[mailer:console] → ${message.to}${message.cc ? ` (cc ${message.cc})` : ""}${message.bcc ? ` (bcc ${message.bcc})` : ""}\n` +
        `  Objet : ${message.subject}\n` +
        `  ${message.text ?? message.html.replace(/<[^>]+>/g, " ").trim().slice(0, 200)}`,
    );
  }
}

// SMTP OVH — branché lors de l'ajout de nodemailer (migration/prod).
class SmtpMailerNotConfigured implements Mailer {
  async send(): Promise<void> {
    throw new Error(
      "MAILER_DRIVER=smtp : driver SMTP (OVH) non encore branché. " +
        "À implémenter avec nodemailer (voir CLAUDE.md §6.1).",
    );
  }
}

let instance: Mailer | null = null;

export function mailer(): Mailer {
  if (instance) return instance;
  const { MAILER_DRIVER } = serverEnv();
  instance = MAILER_DRIVER === "smtp" ? new SmtpMailerNotConfigured() : new ConsoleMailer();
  return instance;
}
