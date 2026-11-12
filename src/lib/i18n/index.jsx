import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import ui from '@/lib/i18n/ui';
import sections from '@/lib/i18n/sections';
import fields from '@/lib/i18n/fields';

// One shared form and database: only the words on screen change. Staff always see English.
export const LANGUAGES = [['en', 'English'], ['ar', 'العربية'], ['fil', 'Filipino'], ['id', 'Bahasa Indonesia'], ['hi', 'हिन्दी'], ['bn', 'বাংলা'], ['ne', 'नेपाली'], ['si', 'සිංහල']];
const STRINGS = { ...ui, ...sections, ...fields };
const KEY = 'aw_lang';
const NO_TRACKING = ['ar', 'hi', 'bn', 'ne', 'si'];

const fill = (s, vars) => (vars && typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s);
const translator = (lang) => {
  const i = LANGUAGES.findIndex(([code]) => code === lang) - 1;
  return (s, vars) => fill((i >= 0 && STRINGS[s]?.[i]) || s, vars);
};

const LanguageContext = createContext({ lang: 'en', setLang: () => {}, t: translator('en') });
export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ enabled, children }) {
  const [choice, setChoice] = useState(() => localStorage.getItem(KEY) || 'en');
  const lang = enabled && LANGUAGES.some(([code]) => code === choice) ? choice : 'en';
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    html.toggleAttribute('data-no-tracking', NO_TRACKING.includes(lang));
  }, [lang]);
  const value = useMemo(() => ({
    lang,
    t: translator(lang),
    setLang: (next) => { localStorage.setItem(KEY, next); setChoice(next); },
  }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}