/**
 * What `workspace` opens when it is asked from elsewhere (`intents` of its config): its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module-toolkit';
import { I18n } from '~/util/i18n';

import { Filter } from './model';
import { getFolderIdOfUri } from './model/business';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: ['SHARE-FOLDER', 'CONTRIB-FOLDER'],
      getRoutes: notification => {
        const resourceUri = notification.backupData.params.resourceUri;
        if (!resourceUri) return undefined;
        const parentId = getFolderIdOfUri(resourceUri);
        if (parentId === undefined) return undefined;
        return [
          {
            name: 'workspace',
            params: { filter: Filter.SHARED, parentId, title: notification.backupData.params.resourceName ?? '' },
          },
        ];
      },
      type: 'WORKSPACE',
    }),
    notificationIntent({
      eventType: 'SHARE',
      getRoutes: notification => {
        const folderUri = notification.backupData.params.resourceFolderUri;
        if (!folderUri) return undefined;
        const parentId = getFolderIdOfUri(folderUri) ?? 'shared';
        const title =
          notification.backupData.params.resourceFolderName === 'Documents personnels'
            ? I18n.get('workspace-filelist-shared')
            : notification.backupData.params.resourceFolderName;
        return [{ name: 'workspace', params: { filter: Filter.SHARED, parentId, title } }];
      },
      type: 'WORKSPACE',
    }),
  ],
};
