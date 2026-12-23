import React from 'react';
import { Platform, ScrollViewProps, TouchableOpacity, View } from 'react-native';

import { Header, HeaderBackButton } from '@react-navigation/elements';
import { ParamListBase } from '@react-navigation/native';
import { NativeStackNavigationOptions, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { Svg, SvgIconName } from '~/framework/components/picture';
import { HeadingXSText } from '~/framework/components/text';
import { usePrevious } from '~/framework/hooks/previous';

import CommunityNavbar from './community-navbar';
import { CommunityNavbarPlaceholder } from './community-navbar/component';
import { BANNER_BASE_HEIGHT } from './community-navbar/styles';
import CommunityScrollViewStickyHeader, { BANNER_ACCELERATION } from './sticky-component';
import styles, { NAVBAR_RIGHT_BUTTON_STYLE } from './styles';
import { CommunityThumbnailNavbarScrollableProps } from './types';

export { NAVBAR_RIGHT_BUTTON_STYLE } from './styles';
export type { CommunityThumbnailNavbarScrollableProps } from './types';

const SCROLL_INDICATOR_INSETS = {
  bottom: 0,
  right: 0.001,
  top: BANNER_BASE_HEIGHT - UI_SIZES.spacing.medium * 2,
};

export default function useCommunityScrollableThumbnail({
  contentContainerStyle: _contentContainerStyle,
  contentInset: _contentInset,
  contentOffset: _contentOffset,
  image,
  navigation,
  onScroll: _onScroll,
  title,
}: CommunityThumbnailNavbarScrollableProps) {
  const { top: statusBarHeight } = useSafeAreaInsets();
  const fixedTitleHeaderStyle = React.useMemo(
    () => [
      styles.titleHeaderWrapper,
      {
        height: UI_SIZES.elements.navbarHeight + statusBarHeight,
        paddingTop: statusBarHeight,
      },
    ],
    [statusBarHeight],
  );
  const fixedTitleHeader = React.useMemo(
    () => (
      <View style={fixedTitleHeaderStyle} key="fixedTitleHeader">
        <View style={styles.titleHeaderInner}>
          <HeadingXSText numberOfLines={1}>{title}</HeadingXSText>
        </View>
      </View>
    ),
    [title, fixedTitleHeaderStyle],
  );
  const banner = React.useMemo(() => <CommunityNavbar image={image} key="banner" />, [image]);
  const placeholderBanner = React.useMemo(() => <CommunityNavbarPlaceholder key="banner" />, []);
  const bannerTotalHeight = BANNER_BASE_HEIGHT + statusBarHeight;

  const [shouldStatusBarDark, setShouldStatusBarDark] = React.useState(false);

  const onScroll = React.useCallback<NonNullable<ScrollViewProps['onScroll']>>(
    event => {
      const newShouldStatusBarDark =
        event.nativeEvent.contentInset.top + event.nativeEvent.contentOffset.y + statusBarHeight / 2 >
        bannerTotalHeight * (1 / BANNER_ACCELERATION);
      if (shouldStatusBarDark !== newShouldStatusBarDark) setShouldStatusBarDark(newShouldStatusBarDark);
      _onScroll?.(event);
    },
    [bannerTotalHeight, shouldStatusBarDark, statusBarHeight, _onScroll],
  );

  const statusBarStyle = shouldStatusBarDark ? 'dark' : 'light';
  const previousStatusBarStyle = usePrevious(statusBarStyle);
  if (previousStatusBarStyle !== statusBarStyle) navigation.setOptions({ statusBarStyle });

  const contentContainerStyle = React.useMemo(
    () => [
      Platform.select({
        default: undefined,
        // ios: { marginTop: -bannerTotalHeight },
      }),
      _contentContainerStyle,
    ],
    [_contentContainerStyle],
  );
  const contentInset = React.useMemo(
    () =>
      Platform.select({
        default: _contentInset,
        ios: {
          ..._contentInset,
          // bottom: -bannerTotalHeight + (_contentInset?.bottom ?? 0),
          // top: bannerTotalHeight + (_contentInset?.top ?? 0),
        },
      }),
    [_contentInset],
  );
  const contentOffset = React.useMemo(
    () =>
      Platform.select({
        default: _contentOffset,
        ios: { x: _contentOffset?.x ?? 0, y: -bannerTotalHeight + (_contentOffset?.y ?? 0) },
      }),
    [_contentOffset, bannerTotalHeight],
  );

  return [
    [fixedTitleHeader, banner] as const,
    {
      contentContainerStyle,
      contentInset,
      contentOffset,
      onScroll,
      scrollIndicatorInsets: SCROLL_INDICATOR_INSETS,
      StickyHeaderComponent: CommunityScrollViewStickyHeader,
      stickyHeaderIndices: useCommunityScrollableThumbnail.stickyHeaderIndices,
    } as const,
    placeholderBanner,
  ] as const;
}
useCommunityScrollableThumbnail.stickyHeaderIndices = [0, 1];

export const communityNavBar = <NavigationParams extends ParamListBase, RouteName extends string & keyof NavigationParams>(
  { navigation }: NativeStackScreenProps<NavigationParams, RouteName>,
  onRightButton?: () => void,
  rightButtonIcon: SvgIconName = 'ui-infoCircle',
): NativeStackNavigationOptions => ({
  header: () => (
    <View>
      <Header
        title=""
        headerRight={
          onRightButton
            ? () => (
                <TouchableOpacity style={NAVBAR_RIGHT_BUTTON_STYLE} onPress={onRightButton} testID="communities-navbar-right">
                  <Svg
                    name={rightButtonIcon}
                    width={UI_SIZES.elements.icon.small}
                    height={UI_SIZES.elements.icon.small}
                    fill={theme.palette.grey.black}
                  />
                </TouchableOpacity>
              )
            : undefined
        }
        headerShadowVisible={false}
        headerStyle={styles.header}
        headerLeft={headerLeftProps => (
          <HeaderBackButton
            {...headerLeftProps}
            backImage={({ tintColor: fill }) => (
              <Svg
                name="ui-rafterLeft"
                fill={fill}
                width={UI_SIZES.elements.navbarIconSize}
                height={UI_SIZES.elements.navbarIconSize}
              />
            )}
            onPress={navigation.goBack}
            displayMode="minimal"
            pressColor="transparent"
            testID="header-back"
            style={styles.navBarLeftButton}
            tintColor={theme.ui.text.regular.toString()}
          />
        )}
      />
    </View>
  ),
  // No minimized header on scroll (iOS 27). To enable it, see `transparentHeaderOptions` in `~/app/navigation-new/screen/options`.
  headerMinimizeBehavior: 'never',
  headerTransparent: true,
});
