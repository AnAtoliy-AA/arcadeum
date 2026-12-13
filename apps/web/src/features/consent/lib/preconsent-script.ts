// Inline <head> script that runs before first paint. The consent banner is
// server-rendered (so first-time visitors see it with the first content and
// it never becomes a late LCP element); for visitors who already have a
// stored choice this flag hides that server-rendered banner before paint, so
// they never see it flash. The client store then decides for real.

import { CONSENT_COOKIE_NAME } from '../model/types';

export const CONSENT_STORED_ATTR = 'data-consent-stored';

export const PRECONSENT_SCRIPT = `(function(){try{if(/(?:^|;\\s*)${CONSENT_COOKIE_NAME}=/.test(document.cookie)){document.documentElement.setAttribute('${CONSENT_STORED_ATTR}','')}}catch(e){}})()`;
