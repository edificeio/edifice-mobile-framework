import type { AudienceReferer } from '~/framework/modules/audience/types';
import appConf from '~/framework/util/appConf';
import { NavigableModuleConfig } from '~/framework/util/moduleTool';

import type { WikiStore } from './store';

export default new NavigableModuleConfig<'wiki', WikiStore>({
  displayOrder: 0,
  entcoreScope: ['wiki', 'explorer'],
  entcoreTrackingName: 'Wiki',
  fileManager: {
    ressource: {
      allow: ['image'],
      multiple: false,
      sources: ['camera', 'gallery'],
    },
  } as const,
  matchEntcoreApp: 'Wiki',
  name: 'wiki',
  storageName: 'wiki',
});

/**
 * Edit mode is not released yet
 */
export const WIKI_PAGE_EDITION_FEATURE_ENABLED = appConf.isDevOrAlpha;

export const wikiAudienceConfig: Pick<AudienceReferer, 'module' | 'resourceType'> = { module: 'wiki', resourceType: 'page' };
