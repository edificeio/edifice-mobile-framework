/**
 * What `mails` opens when it is asked from elsewhere (`intents` of its config): its notifications, and a new message to users.
 */
import { type ConfigForIntents, notificationIntent } from '~/app/module-toolkit';
import { MailsDefaultFolders, MailsVisibleType } from '~/framework/modules/mails/model';
import { getMailCarbonioRight } from '~/framework/modules/mails/rights';
import { getAsResourceIdNotification } from '~/framework/util/notifications';

export const intents: ConfigForIntents = {
  notification: [
    notificationIntent({
      eventType: 'SEND-MESSAGE',
      getRoutes: notification => {
        const notif = getAsResourceIdNotification(notification);
        // As conversation & carbonio use same type & event-type, only the ones of conversation are opened
        if (!notif || notif.resource.uri.indexOf('conversation') === -1) return undefined;
        // In mode `'redirect'`, above the list (the home of the module). Without `fromFolder`, as before (decision 9 of the sheet)
        return [{ name: 'mails/details', params: { fromTimeline: true, id: notif.resource.id } }];
      },
      type: 'MESSAGERIE',
    }),
  ],
  user: [
    {
      action: 'message',
      getRoutes: users => [
        {
          name: 'mails/edit',
          params: {
            // Sending goes back to where the message was written (the profile...)
            fromFolder: MailsDefaultFolders.INBOX,
            fromTimeline: true,
            initialMailInfo: {
              to: users.map(({ displayName, id, type }) => ({ displayName, id, profile: type, type: MailsVisibleType.USER })),
            },
          },
        },
      ],
      // The recipients are users of the platform, that Carbonio doesn't know (decision 5 of the sheet)
      isAvailable: session => !getMailCarbonioRight(session),
    },
  ],
};
