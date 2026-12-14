/**
 * API of « Aide aux devoirs ». It takes and gives types of the model (see `adapter.ts`).
 * Every call is signed with the account given (`accountFetch`): the session of the screen.
 */
import type { HomeworkAssistanceRequest } from '~/framework/modules/homework-assistance/model';
import { getModuleTransport } from '~/framework/util/transport';
import type { AuthActiveAccount } from '~/modules/auth/model';

import { isRequestAccepted, toCallbackBody, toParameters, toResource, toServices } from './adapter';
import type { API } from './types';

// Typed with the scopes of the module (`getModuleTransport`): `/homework-assistance/...`
const transport = getModuleTransport('homework-assistance');

export const homeworkAssistanceService = {
  parameters: {
    get: async (session: AuthActiveAccount) =>
      toParameters(await transport.accountFetch.json<API.ParametersResponse>(session, '/homework-assistance/parameters')),
  },
  request: {
    /**
     * Asks the service to call back.
     * @returns whether the server accepted the request.
     */
    post: async (session: AuthActiveAccount, request: HomeworkAssistanceRequest) => {
      const response = await transport.accountFetch.json<API.CallbackResponse>(
        session,
        `/homework-assistance/services/${request.service.value}/callback`,
        { body: JSON.stringify(toCallbackBody(request)), method: 'POST' },
      );
      return isRequestAccepted(response);
    },
  },
  resources: {
    get: async (session: AuthActiveAccount) =>
      (await transport.accountFetch.json<API.ResourceResponse[]>(session, '/homework-assistance/resources')).map(toResource),
  },
  services: {
    get: async (session: AuthActiveAccount) =>
      toServices(await transport.accountFetch.json<API.ServicesResponse>(session, '/homework-assistance/services/all')),
  },
};
