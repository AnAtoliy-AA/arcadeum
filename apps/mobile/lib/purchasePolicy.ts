import { Platform } from 'react-native';

/**
 * Whether real-money purchases (PayPal gem packs, contributions, external
 * payment links) may be offered in this build.
 *
 * App Store and Google Play require their own in-app purchase systems for
 * digital goods, so the native iOS/Android apps hide these flows until IAP
 * exists. `EXPO_PUBLIC_NATIVE_PURCHASES_ENABLED=true` re-enables them (owner
 * decision D9, e.g. for a region with link-out entitlements). The web build
 * is not affected.
 */
export function arePurchasesAvailable(
  os: string = Platform.OS,
  flag: string | undefined = process.env.EXPO_PUBLIC_NATIVE_PURCHASES_ENABLED,
): boolean {
  if (os === 'web') return true;
  return flag?.trim().toLowerCase() === 'true';
}
