export { ConsentManager } from './ui/ConsentManager';
export { CookieSettingsButton } from './ui/CookieSettingsButton';
export { CookieInventoryTable } from './ui/CookieInventoryTable';
export { useConsentStore } from './model/consentStore';
export { COOKIE_INVENTORY } from './model/inventory';
export {
  getConsent,
  setCategory,
  subscribe,
  openCookieSettings,
  useConsentAllowed,
  useGpc,
  type ConsentSnapshot,
  type ConsentApiCategory,
} from './api';
