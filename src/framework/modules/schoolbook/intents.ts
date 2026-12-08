/**
 * What `schoolbook` opens when it is asked from elsewhere (`intents` of its config): its notifications.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module';
import { schoolbookUriCaptureFunction } from '~/framework/modules/schoolbook/service';
import { getAsResourceUriNotification } from '~/framework/util/notifications';
import { AccountType } from '~/modules/auth/model';
import { getSession } from '~/modules/auth/store/accounts';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      callback: (notification, navigation) => {
        try {
          const session = getSession();
          if (!session) return false;
          // A parent sees the words of a child at a time: the notification doesn't tell which one, the list lets them choose
          if (session.user.type === AccountType.Relative) {
            navigation.navigate('schoolbook');
            return true;
          }
          const notif = getAsResourceUriNotification(notification);
          if (!notif) return false;
          const { schoolbookWordId } = schoolbookUriCaptureFunction(notif.resource.uri);
          if (!schoolbookWordId) return false;
          navigation.navigate('schoolbook/word-details', { schoolbookWordId, studentId: '' });
          return true;
        } catch {
          return false;
        }
      },
      eventType: ['PUBLISH', 'WORD-SHARED', 'WORD-RESEND', 'ACKNOWLEDGE', 'RESPONSE', 'MODIFYRESPONSE'],
      type: 'SCHOOLBOOK',
    }),
  ],
};
