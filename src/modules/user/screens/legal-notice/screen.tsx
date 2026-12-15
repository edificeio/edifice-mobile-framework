import * as React from 'react';
import { TouchableOpacity } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineScreen } from '~/app/navigation-new';
import theme from '~/app/theme';
import { ListItem } from '~/framework/components/listItem';
import { PageView } from '~/framework/components/page';
import { Icon } from '~/framework/components/picture';
import { SmallText } from '~/framework/components/text';
import { withSession } from '~/modules/auth/hoc';
import { usePlatformLegalUrls } from '~/modules/auth/hooks';
import type { LegalUrls } from '~/modules/auth/model';
import service from '~/modules/auth/service';
import { usePlatformLegalUrlsStore } from '~/modules/auth/store/platform-legal-urls';
import { useOpenMedia } from '~/modules/media/hooks';
import { Loading } from '~/ui/Loading';
import { I18n } from '~/util/i18n';

import styles from './styles';

interface LegalItem {
  item: string;
  testID?: string;
}

const LEGAL_ITEMS: LegalItem[] = [
  { item: 'userCharter', testID: 'legal-user-charter' },
  { item: 'cgu', testID: 'legal-user-cgu' },
  { item: 'personalDataProtection', testID: 'legal-user-data-protection' },
  { item: 'cookies', testID: 'legal-cookies' },
];

function UserLegalNoticeScreen(props: { legalUrls: LegalUrls }) {
  const { openPdf } = useOpenMedia();
  const openLegalItem = React.useCallback(
    (legalItem: string) => {
      const selectedLegalTitle = I18n.get(`user-legalnotice-${legalItem.toLowerCase()}`);
      const selectedLegalUrl = props.legalUrls[legalItem];
      if (selectedLegalUrl) openPdf({ src: selectedLegalUrl, title: selectedLegalTitle });
    },
    [openPdf, props.legalUrls],
  );

  const renderLegalItem = React.useCallback(
    (legalItem: LegalItem) => (
      <TouchableOpacity onPress={() => openLegalItem(legalItem.item)} key={legalItem.item}>
        <ListItem
          leftElement={<SmallText>{I18n.get(`user-legalnotice-${legalItem.item.toLowerCase()}`)}</SmallText>}
          rightElement={<Icon name="arrow_down" color={theme.palette.accent.regular} style={styles.itemIcon} />}
          testID={legalItem.testID}
        />
      </TouchableOpacity>
    ),
    [openLegalItem],
  );

  return <PageView>{LEGAL_ITEMS.map(legalItem => renderLegalItem(legalItem))}</PageView>;
}

const UserLegalNoticeScreenLoader = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const { platform } = session;
  const legalUrls = usePlatformLegalUrls(platform.name);

  React.useEffect(() => {
    // here we re-fetch legalUrl every time we enter this screen to ensure we have updated versions
    service.platformConfig
      .authI18n(platform)
      .then(urls => {
        if (urls) usePlatformLegalUrlsStore.getState().setLegalUrls(platform.name, urls);
      })
      .catch(e => console.error('[User] Unable to load the legal urls:', e));
  }, [platform]);

  if (!legalUrls) return <Loading />;
  else return <UserLegalNoticeScreen legalUrls={legalUrls} />;
});
UserLegalNoticeScreenLoader.displayName = 'UserLegalNoticeScreenLoader';

export default defineScreen({
  options: () => ({ title: I18n.get('user-legalnotice-title') }),
  screen: UserLegalNoticeScreenLoader,
});
