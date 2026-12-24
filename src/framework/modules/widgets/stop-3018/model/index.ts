import { AccountType, AuthActiveAccount } from '~/framework/modules/auth/model';

// Who the 3018 card speaks to: the messages and links differ.
export type Stop3018Audience = 'student' | 'relative';

// Resources of the e-Enfance association reachable from the widget.
export type Stop3018Link = 'harassment' | 'faq' | 'quiz';

// As on the web, students get a view of their own and every other profile gets the relative one.
export const getStop3018Audience = (session: AuthActiveAccount): Stop3018Audience =>
  session.user.type === AccountType.Student ? 'student' : 'relative';

const E_ENFANCE_ADDRESS = 'https://e-enfance.org';
const HARASSMENT_LINK = `${E_ENFANCE_ADDRESS}/informer/harcelement-scolaire/`;

// Store page of the 3018 app, the one the web QR code leads to.
export const STOP_3018_APP_URL = 'https://onelink.to/55nrsk';

export const STOP_3018_LINKS: Record<Stop3018Audience, Partial<Record<Stop3018Link, string>>> = {
  relative: {
    faq: `${E_ENFANCE_ADDRESS}/f-a-q-conseils-pour-les-parents/`,
    harassment: HARASSMENT_LINK,
  },
  student: {
    faq: `${E_ENFANCE_ADDRESS}/f-a-q-conseils-pour-les-jeunes/`,
    harassment: HARASSMENT_LINK,
    quiz: `${E_ENFANCE_ADDRESS}/harcelometre/`,
  },
};
