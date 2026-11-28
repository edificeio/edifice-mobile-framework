import { HTTPError } from '~/framework/util/transport/error';

export type IntegratedRequestError = {
  status: number | null;
  key: string | null;
};

const SERVICE_UNAVAILABLE = 503;
const GENERIC_ERROR_KEY = 'edificepronote-integrated-error-generic';
const UNAVAILABLE_KEY = 'edificepronote-integrated-unavailable';

// Server keys (dotted) that have a translation in the mobile i18n files (dashed).
const KNOWN_SERVER_KEYS: ReadonlySet<string> = new Set([
  'edificepronote.integrated.access.denied',
  'edificepronote.integrated.cas.unavailable',
  'edificepronote.integrated.child.unknown',
  'edificepronote.integrated.disabled',
  'edificepronote.integrated.login.failed',
  'edificepronote.integrated.rate.limited',
  'edificepronote.integrated.security.required',
  'edificepronote.integrated.unavailable',
]);

const readKey = (body: unknown): string | null =>
  typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string' ? body.message : null;

export const toIntegratedError = async (error: unknown): Promise<IntegratedRequestError> => {
  if (!(error instanceof HTTPError)) return { key: null, status: null };
  return { key: readKey(await error.read(error.json)), status: error.status };
};

export const errorI18nKey = ({ key, status }: IntegratedRequestError): string => {
  if (key && KNOWN_SERVER_KEYS.has(key)) return key.replaceAll('.', '-');
  return status === SERVICE_UNAVAILABLE ? UNAVAILABLE_KEY : GENERIC_ERROR_KEY;
};
