import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import ui from '@/lib/i18n/ui';
import sections from '@/lib/i18n/sections';
import fields from '@/lib/i18n/fields';
import auth from '@/lib/i18n/auth';
import welcome from '@/lib/i18n/welcome';
import cv from '@/lib/i18n/cv';
import { countryName } from '@/lib/countryNames';
import ui1 from '@/lib/i18n/more/ui1';
import ui2 from '@/lib/i18n/more/ui2';
import ui3 from '@/lib/i18n/more/ui3';
import sectionsMore from '@/lib/i18n/more/sections';
import fields1 from '@/lib/i18n/more/fields1';
import fields2 from '@/lib/i18n/more/fields2';
import fields3 from '@/lib/i18n/more/fields3';

// One shared form and database: only the words on screen change. Staff always see English.
export const LANGUAGES = [['en', 'English'], ['ar', 'العربية'], ['id', 'Bahasa Indonesia'], ['my', 'မြန်မာ'], ['ne', 'नेपाली'], ['am', 'አማርኛ'], ['ur', 'اردو'], ['th', 'ไทย'], ['vi', 'Tiếng Việt'], ['si', 'සිංහල'], ['hi', 'हिन्दी']];
// Column order of the two sets of translation rows.
const COLUMNS = ['ar', 'fil', 'id', 'hi', 'bn', 'ne', 'si'];
const MORE_COLUMNS = ['my', 'am', 'ur', 'th', 'vi'];
const STRINGS = { ...ui, ...sections, ...fields };
const MORE = { ...ui1, ...ui2, ...ui3, ...sectionsMore, ...fields1, ...fields2, ...fields3 };
const KEY = 'aw_lang';
const RTL = ['ar', 'ur'];
const NO_TRACKING = ['ar', 'ur', 'hi', 'ne', 'si', 'my', 'th'];

const AUTH_COLUMNS = ['ar', 'id', 'my', 'ne', 'am', 'hi', 'ur', 'si', 'th', 'vi'];
const AUTH = { ...auth, ...welcome, ...cv };

const fill = (s, vars) => (vars && typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s);
const translator = (lang) => {
  const a = COLUMNS.indexOf(lang);
  const b = MORE_COLUMNS.indexOf(lang);
  const c = AUTH_COLUMNS.indexOf(lang);
  return (s, vars) => fill((a >= 0 && STRINGS[s]?.[a]) || (b >= 0 && MORE[s]?.[b]) || (c >= 0 && AUTH[s]?.[c]) || s, vars);
};

const LanguageContext = createContext({ lang: 'en', picked: true, setLang: () => {}, confirm: () => {}, t: translator('en'), country: (name) => name });
export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ enabled, children }) {
  const [choice, setChoice] = useState(() => localStorage.getItem(KEY) || 'en');
  const [picked, setPicked] = useState(() => !!localStorage.getItem(KEY));
  const lang = enabled && LANGUAGES.some(([code]) => code === choice) ? choice : 'en';
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
    html.toggleAttribute('data-no-tracking', NO_TRACKING.includes(lang));
  }, [lang]);
  const value = useMemo(() => ({
    lang,
    picked,
    t: translator(lang),
    country: (name) => countryName(name, lang),
    setLang: (next) => { localStorage.setItem(KEY, next); setChoice(next); },
    confirm: () => { localStorage.setItem(KEY, lang); setPicked(true); },
  }), [lang, picked]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}