import en from './en';
import kn from './kn';
import hi from './hi';
import ta from './ta';
import te from './te';
import ml from './ml';

export const TRANSLATIONS = {
  en,
  kn,
  hi,
  ta,
  te,
  ml,
};

export function getTranslator(langCode) {
  const dict = TRANSLATIONS[langCode] || en;
  return (key, fallback) => {
    const parts = key.split('.');
    let cur = dict;
    for (const p of parts) {
      cur = cur?.[p];
    }
    if (cur !== undefined) return cur;

    let enCur = en;
    for (const p of parts) {
      enCur = enCur?.[p];
    }
    return enCur !== undefined ? enCur : fallback || key;
  };
}
