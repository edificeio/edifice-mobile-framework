import { AuthActiveAccount } from '~/framework/modules/auth/model';

export const hasWikiCreationRights = (session: AuthActiveAccount): boolean => {
  return session.rights.authorizedActions.some(a => a.name === 'net.atos.entng.wiki.controllers.WikiController|createWiki');
};

const WIKI_PAGE_EDITION_RIGHTS = new Set(['contrib', 'creator', 'manager']);

export const hasWikiPageEditionRights = (wikiRights: string[]): boolean =>
  wikiRights.some(right => WIKI_PAGE_EDITION_RIGHTS.has(right));
