import * as React from 'react';
import { Alert, TouchableOpacity, View } from 'react-native';

import { useHeaderHeight } from '@react-navigation/elements';
import { type StaticScreenProps, useFocusEffect, useIsFocused } from '@react-navigation/native';

import { useUserMenuEntries } from '~/app/module-toolkit';
import { defineScreen, useNavigation } from '~/app/navigation-new';
import theme, { getThemes } from '~/app/theme';
import AlertCard from '~/framework/components/alert';
import DefaultButton from '~/framework/components/buttons/default';
import { ButtonLineGroup, LineButton } from '~/framework/components/buttons/line';
import SecondaryButton from '~/framework/components/buttons/secondary';
import { UI_SIZES, UI_STYLES } from '~/framework/components/constants';
import { PageView } from '~/framework/components/page';
import { Svg } from '~/framework/components/picture';
import ScrollView from '~/framework/components/scrollView';
import { HeadingSText, HeadingXSText, SmallBoldText } from '~/framework/components/text';
import Toast from '~/framework/components/toast';
import { toURISource } from '~/framework/modules/media';
import AppInfo from '~/framework/util/app-info';
import appConf from '~/framework/util/appConf';
import { platformURISource } from '~/framework/util/transport';
import { useZendesk } from '~/framework/util/zendesk';
import { AccountsButton } from '~/modules/auth/components';
import { useAuthFlows } from '~/modules/auth/flows';
import { withSession } from '~/modules/auth/hoc';
import { type AuthActiveAccount, InitialAuthenticationMethod, type PlatformAuthContext } from '~/modules/auth/model';
import service from '~/modules/auth/service';
import { DebugOptions } from '~/modules/debug/components';
import BottomRoundDecoration from '~/modules/user/components/bottom-round-decoration';
import { canSwitchTheme } from '~/modules/user/model/business';
import { UserPreferences, userService } from '~/modules/user/service';
import Avatar, { Size } from '~/ui/avatars/Avatar';
import { I18n } from '~/util/i18n';

import styles from './styles';
import { ModificationType } from './types';

/**
 * Setup a fancy navBar decoration feature
 * That consists of adding a svg as a background that scroll with the page content
 * @returns the React Element of the decoration
 */
function useCurvedNavBarFeature() {
  const navBarHeight = useHeaderHeight() - UI_SIZES.screen.topInset;
  // SVG size management
  const svgDisplayWidth = UI_SIZES.screen.width;
  const svgDisplayHeight = Math.ceil(
    svgDisplayWidth * (useCurvedNavBarFeature.svgOriginalHeight / useCurvedNavBarFeature.svgOriginalWidth),
  );
  const svgDisplayTopOffset =
    Math.ceil(navBarHeight * (svgDisplayWidth / useCurvedNavBarFeature.svgOriginalWidth)) -
    svgDisplayHeight +
    UI_SIZES.elements.statusbarHeight;
  // SVG size management
  return React.useMemo(() => {
    return (
      <Svg
        width={svgDisplayWidth}
        height={svgDisplayHeight}
        style={[styles.navBarSvgDecoration, { top: svgDisplayTopOffset }]}
        fill={theme.palette.primary.regular}
        name={theme.ui.account.headerImage}
      />
    );
  }, [svgDisplayHeight, svgDisplayTopOffset, svgDisplayWidth]);
}

useCurvedNavBarFeature.svgOriginalWidth = 375;
useCurvedNavBarFeature.svgOriginalHeight = 545;
useCurvedNavBarFeature.svgDisplayTopOffsetTolerance = 2;

/**
 * Setup a big avatar that acts as a button to Profile Page
 * @returns the React Element of the avatar button
 */
function useProfileAvatarFeature(session: AuthActiveAccount) {
  const userProfilePicture = React.useMemo(() => {
    if (!session?.platform || !session?.user.avatar || !session?.logTimestamp) return undefined;
    const url = new URL(session.user.avatar, session.platform.url);
    url.searchParams.append('uti', session.logTimestamp.toString());
    return session?.user.avatar ? platformURISource(session?.platform, toURISource(url)) : undefined;
  }, [session?.logTimestamp, session?.platform, session?.user.avatar]);

  const navigation = useNavigation();
  return React.useMemo(() => {
    return !userProfilePicture ? (
      <TouchableOpacity onPress={() => navigation.navigate('user/profile')}>
        <Avatar sourceOrId={userProfilePicture} size={Size.xxl} id="" testID="account-user-image" />
      </TouchableOpacity>
    ) : (
      <Avatar sourceOrId={userProfilePicture} size={Size.xxl} id="" testID="account-user-image" />
    );
  }, [navigation, userProfilePicture]);
}

/**
 * Setup the menu for Profile section of Account screen
 * @param session
 * @returns the React Element of the menu
 */
function useProfileMenuFeature(session: AuthActiveAccount) {
  const navigation = useNavigation();
  return React.useMemo(
    () => (
      <>
        <HeadingXSText style={styles.userInfoName} testID="account-username">
          {session?.user.displayName}
        </HeadingXSText>
        <SmallBoldText style={{ color: theme.color.profileTypes[session?.user.type!] }} testID="account-profil-type">
          {I18n.get(`user-profiletypes-${session?.user.type}`.toLowerCase())}
        </SmallBoldText>
        <SecondaryButton
          text={I18n.get('user-page-userfilebutton')}
          action={() => {
            navigation.navigate('user/profile');
          }}
          style={styles.userInfoButton}
          testID="account-see-profil"
        />
      </>
    ),
    [navigation, session?.user.displayName, session?.user.type],
  );
}

/**
 * Order of the links of the section « Autres », sorted with the ones of the other modules (`entries.userMenu`, see `order`):
 * the ad of the day of `splashads` is 30.
 */
const OTHER_LINKS_ORDER = { help: 10, legalNotice: 40, whoAreWe: 20 };

interface OtherLink {
  icon: string;
  onPress: () => void;
  order?: number;
  testID: string;
  title: string;
}

/** By `order` (ascending), the links without one last; `sort` is stable. Same order as `getUserMenuEntries`. */
const sortOtherLinks = (links: OtherLink[]) =>
  links.sort((a, b) => {
    if (a.order === b.order) return 0;
    if (a.order === undefined) return 1;
    if (b.order === undefined) return -1;
    return a.order - b.order;
  });

/**
 * Setup the menu for Account screen
 * @param session
 * @returns the React Element of the menus
 */
function useAccountMenuFeature(session: AuthActiveAccount, focusedRef: React.MutableRefObject<boolean>) {
  const navigation = useNavigation();
  const [currentLoadingMenu, setCurrentLoadingMenu] = React.useState<ModificationType | undefined>(undefined);
  const authContextRef = React.useRef<PlatformAuthContext | undefined>(undefined);

  const fetchAuthContext = React.useCallback(async () => {
    if (!session) return;
    if (!authContextRef.current) authContextRef.current = await service.platformConfig.context(session.platform);
    return authContextRef.current;
  }, [session]);

  const fetchMFAValidationInfos = React.useCallback(async () => {
    const { needMfa } = await service.requirements.getState(session);
    if (needMfa) await service.mfaValidation.getValidationState(session);
    return needMfa;
  }, [session]);

  const editUserInformation = React.useCallback(
    async (modificationType: ModificationType) => {
      try {
        setCurrentLoadingMenu(modificationType);
        if (!(await fetchAuthContext())) throw new global.Error('No session');
        let needMfa: undefined | boolean;
        if (modificationType !== ModificationType.PASSWORD) needMfa = await fetchMFAValidationInfos();
        setCurrentLoadingMenu(undefined);
        if (!focusedRef.current) return;
        if (modificationType === ModificationType.PASSWORD) navigation.navigate('user/change-password');
        else {
          const routeName = modificationType === ModificationType.EMAIL ? 'user/change-email' : 'user/change-mobile';
          // The identity is confirmed first when the platform asks for it: the modal gives `true` once confirmed, `undefined` if left
          if (needMfa && !(await navigation.navigateAsync('user/mfa'))) return;
          navigation.navigate(routeName);
        }
      } catch {
        setCurrentLoadingMenu(undefined);
        Toast.showError(I18n.get('user-page-error-text'));
      }
    },
    [fetchAuthContext, fetchMFAValidationInfos, focusedRef, navigation],
  );

  const isFederated = session.method === InitialAuthenticationMethod.WAYF_SAML;
  const showWhoAreWe = appConf.whoAreWeEnabled;
  const canChooseTheme = canSwitchTheme(session.rights.authorizedActions, getThemes().length);
  // Links of the other modules (`entries.userMenu`). Read again at each render: the home renders again when it gets the focus back
  // (`useIsFocused` of the screen), so that their `if` are read again (the ad of the day appears once its modal is closed)
  const configurationLinks = useUserMenuEntries('configuration');
  const otherLinks = useUserMenuEntries('others');

  //
  // Zendesk stuff
  //
  const showHelpCenter = appConf.zendeskHelpCenterEnabled;
  const zendesk = useZendesk();

  const loadHealthCheck = React.useCallback(async () => {
    try {
      const healthCheckResult = await zendesk?.healthCheck();
      console.debug('Zendesk health check: ', healthCheckResult);
    } catch (error) {
      Toast.showError(`Zendesk health check error: ${(error as Error).message}`);
    }
  }, [zendesk]);

  React.useEffect(() => {
    if (showHelpCenter)
      try {
        loadHealthCheck();
        zendesk?.changeTheme(theme.palette.primary.regular as string);
        zendesk?.setAnonymousIdentity({
          email: 'mobile@edifice.io',
          name: 'Edifice Mobile',
        });
        zendesk?.setHelpCenterLocaleOverride('fr');
      } catch (error) {
        Toast.showError(`Zendesk initialisation failed: ${(error as Error).message}`);
      }
  }, []);

  const openHelpCenter = React.useCallback(async () => {
    if (showHelpCenter)
      try {
        await zendesk?.openHelpCenter({
          groupIds: appConf.zendeskSections!,
          groupType: 'section',
          labels: [],
          showContactOptions: false,
        });
      } catch (error) {
        Toast.showError(`Error opening Zendesk help center: ${(error as Error).message}`);
      }
  }, [showHelpCenter, zendesk]);

  //
  // Show User Home Screen
  //

  return React.useMemo(
    () => (
      <>
        <View style={styles.section}>
          <HeadingSText style={styles.sectionTitle} testID="account-configuration">
            {I18n.get('user-page-configuration')}
          </HeadingSText>
          <ButtonLineGroup>
            {!isFederated ? (
              <LineButton
                loading={currentLoadingMenu === ModificationType.PASSWORD}
                disabled={!!currentLoadingMenu}
                title={I18n.get('user-page-editpassword')}
                onPress={() => editUserInformation(ModificationType.PASSWORD)}
                icon="ui-lock"
                testID="account-change-password"
              />
            ) : null}
            <LineButton
              loading={currentLoadingMenu === ModificationType.EMAIL}
              disabled={!!currentLoadingMenu}
              title={I18n.get('user-page-editemail')}
              onPress={() => editUserInformation(ModificationType.EMAIL)}
              icon="ui-mail"
              testID="account-change-email"
            />
            <LineButton
              loading={currentLoadingMenu === ModificationType.MOBILE}
              disabled={!!currentLoadingMenu}
              title={I18n.get('user-page-editmobile')}
              onPress={() => editUserInformation(ModificationType.MOBILE)}
              icon="ui-smartphone"
              testID="account-change-phone"
            />
            <LineButton
              disabled={!!currentLoadingMenu}
              title={I18n.get('user-page-editlang')}
              onPress={() => navigation.navigate('user/lang')}
              icon="ui-globe"
              testID="account-change-language"
            />
            {canChooseTheme ? (
              <LineButton
                disabled={!!currentLoadingMenu}
                title={I18n.get('user-page-edittheme')}
                onPress={() => navigation.navigate('user/theme')}
                icon="ui-image"
                testID="account-change-theme"
              />
            ) : null}
            {configurationLinks.map(link => (
              <LineButton
                key={link.testID}
                disabled={!!currentLoadingMenu}
                title={I18n.get(link.labelI18n)}
                onPress={() => navigation.navigate(link.route)}
                icon={link.icon}
                testID={link.testID}
              />
            ))}
          </ButtonLineGroup>
        </View>
        <View style={[styles.section, styles.sectionLast]}>
          <HeadingSText style={styles.sectionTitle} testID="account-others">
            {I18n.get('user-page-others')}
          </HeadingSText>
          <ButtonLineGroup>
            {sortOtherLinks([
              ...(showHelpCenter
                ? [
                    {
                      icon: 'ui-question',
                      onPress: () => {
                        openHelpCenter();
                      },
                      order: OTHER_LINKS_ORDER.help,
                      testID: 'account-help',
                      title: I18n.get('user-help-title'),
                    },
                  ]
                : []),
              ...(showWhoAreWe
                ? [
                    {
                      icon: appConf.whoAreWe?.icon || 'ui-edifice',
                      onPress: () => {
                        navigation.navigate('user/who-are-we');
                      },
                      order: OTHER_LINKS_ORDER.whoAreWe,
                      testID: 'account-who-are-we',
                      title: I18n.get('user-whoarewe-title'),
                    },
                  ]
                : []),
              {
                icon: 'ui-checklist',
                onPress: () => {
                  navigation.navigate('user/legal-notice');
                },
                order: OTHER_LINKS_ORDER.legalNotice,
                testID: 'account-legal',
                title: I18n.get('user-legalnotice-title'),
              },
              ...otherLinks.map(link => ({
                icon: link.icon,
                onPress: () => navigation.navigate(link.route),
                order: link.order,
                testID: link.testID,
                title: I18n.get(link.labelI18n),
              })),
            ]).map(link => (
              <LineButton key={link.testID} title={link.title} onPress={link.onPress} icon={link.icon} testID={link.testID} />
            ))}
          </ButtonLineGroup>
        </View>
      </>
    ),
    [
      isFederated,
      currentLoadingMenu,
      canChooseTheme,
      configurationLinks,
      showHelpCenter,
      showWhoAreWe,
      otherLinks,
      navigation,
      editUserInformation,
      openHelpCenter,
    ],
  );
}

/**
 * Setup a Logout button feature
 * @param handleLogout a callback supposed to log the user out.
 * @returns the React Element of the logout button
 */
function useLogoutFeature(handleLogout: () => Promise<unknown>) {
  /**
   * Displays an Alert to the user that allows logging out
   * Caution: Alert callbacks eats any exception thrown silently.
   */
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const logout = React.useCallback(async () => {
    try {
      setIsLoggingOut(true);
      await handleLogout();
    } catch {
      Toast.showError(I18n.get('user-page-error-text'));
    } finally {
      setIsLoggingOut(false);
    }
  }, [handleLogout]);
  const doLogout = React.useCallback(() => {
    Alert.alert('', I18n.get('auth-disconnect-confirm'), [
      {
        style: 'default',
        text: I18n.get('common-cancel'),
      },
      {
        onPress: logout,
        style: 'destructive',
        text: I18n.get('user-page-disconnect'),
      },
    ]);
  }, [logout]);
  /**
   * renders the logout button
   */
  return React.useMemo(() => {
    return (
      <DefaultButton
        text={I18n.get('user-page-disconnect')}
        contentColor={theme.palette.status.failure.regular}
        action={doLogout}
        loading={isLoggingOut}
        iconLeft="ui-logout"
        testID="account-logout"
      />
    );
  }, [doLogout, isLoggingOut]);
}

/**
 * Setup a version details feature.
 * @returns the React Element of the version details text
 */
function useVersionDetailsFeature(session: AuthActiveAccount, debugVisible: boolean) {
  const currentPlatform = session?.platform.name;
  return React.useMemo(() => {
    if (debugVisible)
      return (
        <>
          {appConf.isDebugEnabled ? (
            <DebugOptions />
          ) : (
            <SmallBoldText style={styles.version}>
              {`${useVersionDetailsFeature.versionType} (${useVersionDetailsFeature.buildNumber}) – ${useVersionDetailsFeature.versionOverride} – ${currentPlatform} - ${useVersionDetailsFeature.os} ${useVersionDetailsFeature.osVersion} - ${useVersionDetailsFeature.deviceModel}`}
            </SmallBoldText>
          )}
        </>
      );
    return null;
  }, [currentPlatform, debugVisible]);
}

/**
 * Setup a version number feature that can secretly display detailed information when long pressed.
 * @returns the React Element of the touchable version text
 */
function useVersionFeature(setDebugVisible, scrollViewRef) {
  /**
   * When true, additional information is displayed above (build/platform/override)
   */
  const toggleVersionDetails = React.useCallback(() => {
    setDebugVisible(oldState => !oldState);
    // setTimeout is used to wait for the ScrollView height to update (after details are shown).
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd();
    }, 0);
  }, [scrollViewRef, setDebugVisible]);
  return React.useMemo(() => {
    return (
      <TouchableOpacity onLongPress={toggleVersionDetails}>
        <SmallBoldText style={styles.version} testID="account-version-number">
          {I18n.get('user-page-versionnumber')} {useVersionFeature.versionNumber}
        </SmallBoldText>
      </TouchableOpacity>
    );
  }, [toggleVersionDetails]);
}

// All these values are compile-time constants. So we decalre them as function statics.
useVersionDetailsFeature.buildNumber = AppInfo.app.buildNumber;
useVersionDetailsFeature.deviceModel = AppInfo.device.model;
useVersionDetailsFeature.os = AppInfo.device.systemName;
useVersionDetailsFeature.osVersion = AppInfo.device.systemVersion;
useVersionDetailsFeature.versionType = AppInfo.build.type;
useVersionDetailsFeature.versionOverride = AppInfo.build.override;
useVersionFeature.versionNumber = AppInfo.app.version;

/**
 * UserHomeScreen component
 */
const UserHomeScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const [debugVisible, setDebugVisible] = React.useState<boolean>(false);
  const [userPreferences, setUserPreferences] = React.useState<UserPreferences | null>(null);
  const { logout } = useAuthFlows();

  const scrollViewRef = React.useRef(null);
  // Manages focus to send to others features in this screen.
  // We must store it in a Ref because of async operations.
  // `useIsFocused` also renders the screen again when it gets the focus back: the links of the other modules are read again.
  const focusedRef = React.useRef(useIsFocused());

  useFocusEffect(
    React.useCallback(() => {
      focusedRef.current = true;
      return () => {
        focusedRef.current = false;
      };
    }, []),
  );

  React.useEffect(() => {
    let cancelled = false;

    const loadUserPreferences = async () => {
      try {
        const preferences = await userService.person.getUserPreferences();
        if (!cancelled) setUserPreferences(preferences);
      } catch {
        if (!cancelled) setUserPreferences(null);
      }
    };

    if (!session) {
      setUserPreferences(null);
      return () => {
        cancelled = true;
      };
    }

    setUserPreferences(null);
    loadUserPreferences();

    return () => {
      cancelled = true;
    };
  }, [session]);

  const navBarDecoration = useCurvedNavBarFeature();
  const avatarButton = useProfileAvatarFeature(session);
  const profileMenu = useProfileMenuFeature(session);
  const accountMenu = useAccountMenuFeature(session, focusedRef);
  const logoutButton = useLogoutFeature(logout);
  const versionDetails = useVersionDetailsFeature(session, debugVisible);
  const versionButton = useVersionFeature(setDebugVisible, scrollViewRef);
  const showQuietHoursAlert = userPreferences?.quietHours?.enabled === true;
  const quietHoursAlert = React.useMemo(() => {
    if (!showQuietHoursAlert) return null;
    return (
      <AlertCard
        type="info"
        text={I18n.get('user-page-quiet-hours-alert')}
        style={styles.notificationsAlert}
        testID="account-push-notifications-alert"
      />
    );
  }, [showQuietHoursAlert]);

  return (
    <PageView style={styles.page} showNetworkBar={false}>
      <ScrollView
        ref={scrollViewRef}
        style={UI_STYLES.flex1}
        bottomInset={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}>
        <View style={styles.sectionUserInfo}>
          {navBarDecoration}
          {avatarButton}
          {profileMenu}
          {quietHoursAlert}
        </View>
        {accountMenu}
        <View style={styles.sectionBottom}>
          <AccountsButton testID="account-add-account" style={styles.accountButton} />
          {logoutButton}
          {versionDetails}
          <BottomRoundDecoration style={styles.bottomRoundDecoration} child={versionButton} />
        </View>
      </ScrollView>
    </PageView>
  );
});
UserHomeScreen.displayName = 'UserHomeScreen';

export default defineScreen({
  options: () => ({ headerShadowVisible: false, title: I18n.get('user-profile-myaccount') }),
  screen: UserHomeScreen,
});
