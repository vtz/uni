import { getRequestConfig } from 'next-intl/server';
import { defaultLocale, type Locale, locales } from './config';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !locales.includes(locale as Locale)) {
    locale = defaultLocale;
  }

  const messages = (await import(`@/messages/${locale}/common.json`)).default as Record<
    string,
    unknown
  >;

  return {
    locale,
    messages,
  };
});
