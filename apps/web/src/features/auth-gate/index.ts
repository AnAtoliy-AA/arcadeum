export {
  hasPaymentSession,
  withResumeIntent,
  resumeIntent,
  parseResumeIntent,
  RESUME_PARAM,
} from './lib/session-gate';
export type { ResumeKind, SessionGateInput } from './lib/session-gate';
export {
  sanitizeReturnTo,
  buildSignInHref,
  rememberReturnTo,
  RETURN_TO_PARAM,
} from '@/shared/lib/auth-return';
export { useSignInPromptStore } from './store/signInPromptStore';
export { useRequireSession } from './hooks/useRequireSession';
export { useResumeIntent } from './hooks/useResumeIntent';
export { SignInRequiredPanel } from './ui/SignInRequiredPanel';
