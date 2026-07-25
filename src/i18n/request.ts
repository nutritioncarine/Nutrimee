import { getRequestConfig } from "next-intl/server";

// V1 : locale unique "fr", mais architecture i18n-ready (voir CLAUDE.md).
// Pas de routing d'URL par locale en V1 — une seule locale servie.
export const DEFAULT_LOCALE = "fr";

export default getRequestConfig(async () => {
  const locale = DEFAULT_LOCALE;
  const messages = (await import(`./messages/${locale}.json`)).default;
  return { locale, messages };
});
