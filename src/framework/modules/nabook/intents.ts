/**
 * What `nabook` opens when it is asked from elsewhere (`intents` of its config): the links of the platform to Nabook.
 */
import { type ConfigForIntents, Module } from '~/app/module-toolkit';

export const intents: ConfigForIntents = {
  // A link of the platform whose path starts with the segment `nabook` (`/nabook`, `/nabook/…`) opens the module instead of the
  // browser (ENABLING-382). The query and the hash don't count.
  url: [{ getRoutes: url => (url.pathname.split('/').filter(Boolean)[0] === 'nabook' ? [{ name: Module.HomeRoute }] : undefined) }],
};
