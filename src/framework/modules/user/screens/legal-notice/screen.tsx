import * as React from 'react';
import { TouchableOpacity } from 'react-native';

import type { NativeStackNavigationOptions, NativeStackScreenProps } from '@react-navigation/native-stack';
import { connect, useDispatch } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';

import { IGlobalState } from '~/app/store';
import theme from '~/app/theme';
import { EmptyConnectionScreen } from '~/framework/components/empty-screens';
import { ListItem } from '~/framework/components/listItem';
import { PageView } from '~/framework/components/page';
import { Icon } from '~/framework/components/picture';
import { SmallText } from '~/framework/components/text';
import { useConstructor } from '~/framework/hooks/constructor';
import { getPlatform, getPlatformLegalUrls } from '~/framework/modules/auth/redux/reducer';
import { loadPlatformLegalUrlsAction } from '~/framework/modules/auth/thunks';
import { UserNavigationParams, userRouteNames } from '~/framework/modules/user/navigation';
import { navBarOptions } from '~/framework/navigation/navBar';
import { useOpenMedia } from '~/modules/media/hooks';
import { Loading } from '~/ui/Loading';
import { I18n } from '~/util/i18n';

import styles from './styles';
import type { LegalItem, UserLegalNoticeScreenPrivateProps, UserLegalNoticeScreenProps } from './types';

export const computeNavBar = ({
  navigation,
  route,
}: NativeStackScreenProps<UserNavigationParams, typeof userRouteNames.legalNotice>): NativeStackNavigationOptions => ({
  ...navBarOptions({
    backButtonTestID: 'legal-back',
    navigation,
    route,
    title: I18n.get('user-legalnotice-title'),
    titleTestID: 'legal-title',
  }),
});

const LEGAL_ITEMS: LegalItem[] = [
  { item: 'userCharter', testID: 'legal-user-charter' },
  { item: 'cgu', testID: 'legal-user-cgu' },
  { item: 'personalDataProtection', testID: 'legal-user-data-protection' },
  { item: 'cookies', testID: 'legal-cookies' },
];

function UserLegalNoticeScreen(
  props: UserLegalNoticeScreenPrivateProps & Pick<Required<UserLegalNoticeScreenPrivateProps>, 'legalUrls'>,
) {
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

const UserLegalNoticeScreenLoader = (props: UserLegalNoticeScreenPrivateProps) => {
  const { legalUrls } = props;
  const platform = getPlatform();
  const dispatch = useDispatch<ThunkDispatch<any, any, any>>();

  useConstructor(async () => {
    if (/* !legalUrls && */ platform) {
      // here we re-fetch legalUrl every time we enter this screen to ensure we have updated versions
      dispatch(loadPlatformLegalUrlsAction(platform));
    }
  });

  if (!platform) return <EmptyConnectionScreen />;
  if (!legalUrls) return <Loading />;
  else return <UserLegalNoticeScreen {...props} legalUrls={legalUrls} />;
};

export default connect((state: IGlobalState, props: UserLegalNoticeScreenProps) => {
  return {
    legalUrls: getPlatformLegalUrls(),
  };
})(UserLegalNoticeScreenLoader);
