import { errorI18nKey, toIntegratedError } from '~/framework/modules/edificepronote/service/error';
import { HTTPError } from '~/framework/util/transport/error';

const httpError = (status: number, body: unknown) => new HTTPError({ json: async () => body, status } as Response);

describe('toIntegratedError', () => {
  it('reads the status and the i18n key of an HTTP error', async () => {
    const error = await toIntegratedError(httpError(503, { message: 'edificepronote.integrated.cas.unavailable' }));

    expect(error).toEqual({ key: 'edificepronote.integrated.cas.unavailable', status: 503 });
  });

  it('has no key when the body is not the expected JSON', async () => {
    expect(await toIntegratedError(httpError(500, 'Internal Server Error'))).toEqual({ key: null, status: 500 });
  });

  it('has no status for a network failure', async () => {
    expect(await toIntegratedError(new Error('Network request failed'))).toEqual({ key: null, status: null });
  });
});

describe('errorI18nKey', () => {
  it('turns a known server key into its mobile key', () => {
    expect(errorI18nKey({ key: 'edificepronote.integrated.rate.limited', status: 429 })).toBe(
      'edificepronote-integrated-rate-limited',
    );
  });

  it('says PRONOTE is unavailable on a 503 without a known key', () => {
    expect(errorI18nKey({ key: null, status: 503 })).toBe('edificepronote-integrated-unavailable');
    expect(errorI18nKey({ key: 'edificepronote.launch.timeout', status: 503 })).toBe('edificepronote-integrated-unavailable');
  });

  it('falls back on the generic message', () => {
    expect(errorI18nKey({ key: null, status: null })).toBe('edificepronote-integrated-error-generic');
    expect(errorI18nKey({ key: 'Unauthorized', status: 401 })).toBe('edificepronote-integrated-error-generic');
  });
});
