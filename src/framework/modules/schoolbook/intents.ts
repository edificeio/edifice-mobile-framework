/**
 * What `schoolbook` opens when it is asked from elsewhere (`intents` of its config): its notifications.
 */
import { type ConfigForIntents, Module, notificationIntent } from '~/app/module-toolkit';
import { schoolbookUriCaptureFunction } from '~/framework/modules/schoolbook/service';
import { getAsResourceUriNotification } from '~/framework/util/notifications';
import { AccountType } from '~/modules/auth/model';
import { getSession } from '~/modules/auth/store/accounts';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: ['PUBLISH', 'WORD-SHARED', 'WORD-RESEND', 'ACKNOWLEDGE', 'RESPONSE', 'MODIFYRESPONSE'],
      getRoutes: notification => {
        const session = getSession();
        if (!session) return undefined;
        // A parent sees the words of a child at a time: the notification doesn't tell which one, the list lets them choose
        if (session.user.type === AccountType.Relative) return [{ name: Module.HomeRoute }];
        const notif = getAsResourceUriNotification(notification);
        if (!notif) return undefined;
        const { schoolbookWordId } = schoolbookUriCaptureFunction(notif.resource.uri);
        if (!schoolbookWordId) return undefined;
        return [{ name: 'schoolbook/word-details', params: { schoolbookWordId, studentId: '' } }];
      },
      type: 'SCHOOLBOOK',
    }),
  ],
};
