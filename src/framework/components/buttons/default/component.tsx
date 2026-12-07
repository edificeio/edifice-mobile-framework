import * as React from 'react';
import { useState } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';

import styles, { BUTTON_ICON_SIZE } from './styles';
import { DefaultButtonProps } from './types';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { Svg } from '~/framework/components/picture';
import { SmallBoldText } from '~/framework/components/text';
import Toast from '~/framework/components/toast';
import { openUrl } from '~/framework/util/linking';

// Buttons already reported as clickable without name (dev warning shown once per icon or url).
const BUTTONS_WARNED_WITHOUT_NAME = new Set<string>();

export const DefaultButton = (props: DefaultButtonProps) => {
  const {
    action,
    contentColor,
    disabled,
    iconLeft,
    iconRight,
    loading,
    requireSession = true,
    showConfirmation = true,
    style,
    testID,
    text,
    TextComponent = SmallBoldText,
    url,
  } = props;
  const [layoutWidth, setLayoutWidth] = useState(0);
  const [layoutHeight, setLayoutHeight] = useState(0);
  const [loadingButton, setLoadingButton] = useState(false);

  const contentColorStyle = { color: contentColor ?? theme.palette.grey.graphite };

  const openActionUrl = async () => {
    try {
      if (!url) throw new Error('DefaultButton: no url to open');
      setLoadingButton(true);
      await openUrl(url, undefined, undefined, showConfirmation, requireSession);
    } catch {
      Toast.showError(I18n.get('toast-error-text'));
    } finally {
      setLoadingButton(false);
    }
  };

  const onPressAction = () => {
    if (url) return openActionUrl();
    if (action) return action();
  };

  const memorizeWidthButton = e => {
    // memoize button width for setting correct width when loading state
    if (!layoutWidth || e?.nativeEvent?.layout?.width > layoutWidth) setLayoutWidth(e?.nativeEvent?.layout?.width);
    if (!layoutHeight) setLayoutHeight(e?.nativeEvent?.layout?.height);
  };

  const renderIcon = (iconName, position) => {
    if ((!iconName && !url) || (!!url && position === 'left')) return;
    return (
      <Svg
        name={iconName ?? 'pictos-external-link'}
        width={BUTTON_ICON_SIZE}
        height={BUTTON_ICON_SIZE}
        fill={contentColor ?? theme.palette.grey.graphite}
      />
    );
  };

  const renderText = () => {
    if (!text) return;
    return (
      <SmallBoldText numberOfLines={1} style={[styles.text, contentColorStyle]}>
        {text}
      </SmallBoldText>
    );
  };

  const renderContent = () => {
    if (loading || loadingButton)
      return <ActivityIndicator color={contentColor ?? theme.palette.grey.graphite} style={styles.indicator} />;
    return (
      <>
        {renderIcon(iconLeft, 'left')}
        {text && (
          <TextComponent numberOfLines={1} style={[styles.text, contentColorStyle]}>
            {text}
          </TextComponent>
        )}
        {renderIcon(iconRight, 'right')}
      </>
    );
  };

  const isClickable = !!(url || action);
  const WrapperComponent = isClickable ? TouchableOpacity : View;

  if (__DEV__ && isClickable && !text && !props.accessibilityLabel) {
    const warningKey = iconLeft ?? iconRight ?? url ?? 'unknown';
    if (!BUTTONS_WARNED_WITHOUT_NAME.has(warningKey)) {
      BUTTONS_WARNED_WITHOUT_NAME.add(warningKey);
      console.warn(
        `[DefaultButton] Clickable button "${warningKey}" has no text nor accessibilityLabel: screen readers cannot name it.`,
      );
    }
  }

  // Role and hint before the props spread so a call can override them; the name stays while loading.
  const accessibilityProps = isClickable
    ? {
        accessibilityHint: url ? I18n.get('common-openinbrowser-a11yhint') : undefined,
        accessibilityRole: url ? ('link' as const) : ('button' as const),
      }
    : undefined;
  const accessibilityOverrides = isClickable
    ? {
        accessibilityLabel: props.accessibilityLabel ?? text,
        accessibilityState: { busy: !!(loading || loadingButton), disabled: !!(loading || disabled), ...props.accessibilityState },
      }
    : undefined;

  return (
    <WrapperComponent
      onLayout={memorizeWidthButton.bind(this)}
      {...accessibilityProps}
      {...props}
      {...accessibilityOverrides}
      style={[
        styles.commonView,
        style,
        { ...(loading || loadingButton ? { height: layoutHeight, width: layoutWidth } : undefined) },
        disabled ? styles.disabled : undefined,
      ]}
      {...(url || action ? { onPress: onPressAction } : undefined)}
      {...(loading || disabled ? { disabled: true } : {})}
      {...(testID ? { testID } : {})}>
      {renderContent()}
    </WrapperComponent>
  );
};
