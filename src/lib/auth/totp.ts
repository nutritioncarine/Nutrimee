import { authenticator } from "otplib";
import QRCode from "qrcode";

const ISSUER = "Nutrimee";

export function generateTotpSecret(): string {
  return authenticator.generateSecret();
}

export function verifyTotp(token: string, secret: string): boolean {
  try {
    return authenticator.verify({ token: token.replace(/\s/g, ""), secret });
  } catch {
    return false;
  }
}

/** URI otpauth:// + Data-URL du QR code à scanner (Google Authenticator, Authy…). */
export async function totpQrDataUrl(email: string, secret: string): Promise<string> {
  const uri = authenticator.keyuri(email, ISSUER, secret);
  return QRCode.toDataURL(uri);
}
