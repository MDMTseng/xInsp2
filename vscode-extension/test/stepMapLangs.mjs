// The languages a step map E2E launcher runs its suite in (D14):
// STEP_MAP_LANG=zh-TW|en picks one; unset runs both.
export const stepMapLangs = () => (process.env.STEP_MAP_LANG ? [process.env.STEP_MAP_LANG] : ['zh-TW', 'en']);
