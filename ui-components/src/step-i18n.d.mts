// Types for step-i18n.mjs (the Step Map's UI strings, D14).
export type Lang = 'zh-TW' | 'en';
export declare const LANGS: readonly Lang[];
export declare const DEFAULT_LANG: Lang;
export declare const STRINGS: Record<Lang, Record<string, string>>;
/** zh-* → zh-TW, anything else → en. */
export declare function langOf(tag: string | undefined | null): Lang;
/** Setting value (auto | zh-TW | en) + environment language → a locale. */
export declare function resolveLang(pref: string | undefined | null, envLang: string | undefined | null): Lang;
/** A nested message (an arg translated in the same locale). */
export interface I18nMsg { key: string; args?: Record<string, unknown>; }
export declare function t(lang: string | undefined | null, key: string, args?: Record<string, unknown>): string;
export declare function translator(lang: string | undefined | null): (key: string, args?: Record<string, unknown>) => string;
export declare function statusWords(lang: string | undefined | null): Record<string, string>;
export declare function warningText(w: { key?: string; args?: Record<string, unknown>; msg?: string } | null | undefined, lang: string | undefined | null): string;
export declare function placeholders(s: string): string[];
