/**
 * What `workspace` opens when it is asked from elsewhere (`intents` of its config): its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module';
import { I18n } from '~/util/i18n';

import { Filter } from './model';
import { getFolderIdOfUri } from './model/business';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      callback: (notification, navigation) => {
        try {
          // 1. Get notification data
          const resourceUri = notification.backupData.params.resourceUri;
          if (!resourceUri) return false;
          const parentId = getFolderIdOfUri(resourceUri);
          if (parentId === undefined) return false;

          // 2. actual navigation action
          navigation.navigate('workspace', {
            filter: Filter.SHARED,
            parentId,
            title: notification.backupData.params.resourceName ?? '',
          });
          return true;
        } catch {
          return false;
        }
      },
      eventType: ['SHARE-FOLDER', 'CONTRIB-FOLDER'],
      type: 'WORKSPACE',
    }),
    notificationIntent({
      callback: (notification, navigation) => {
        try {
          // 1. Get notification data
          const folderUri = notification.backupData.params.resourceFolderUri;
          if (!folderUri) return false;
          const parentId = getFolderIdOfUri(folderUri) ?? 'shared';
          const title =
            notification.backupData.params.resourceFolderName === 'Documents personnels'
              ? I18n.get('workspace-filelist-shared')
              : notification.backupData.params.resourceFolderName;

          // 2. actual navigation action
          navigation.navigate('workspace', {
            filter: Filter.SHARED,
            parentId,
            title,
          });
          return true;
        } catch {
          return false;
        }
      },
      eventType: 'SHARE',
      type: 'WORKSPACE',
    }),
  ],
};
