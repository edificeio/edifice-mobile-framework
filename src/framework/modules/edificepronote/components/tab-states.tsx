import * as React from 'react';
import { StyleSheet, View } from 'react-native';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { getScaleImageSize, UI_SIZES } from '~/framework/components/constants';
import { LoadingIndicator } from '~/framework/components/loading';
import { Svg, SvgIconName } from '~/framework/components/picture';
import { BodyBoldText, SmallText } from '~/framework/components/text';
import { errorI18nKey, IntegratedRequestError } from '~/framework/modules/edificepronote/service/error';

import { TONE_COLORS } from './styles';

const EMPTY_IMAGE_SIZE = getScaleImageSize(120);

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    gap: UI_SIZES.spacing.small,
    paddingVertical: UI_SIZES.spacing.big,
  },
  emptyText: {
    color: theme.palette.primary.regular,
    textAlign: 'center',
  },
  error: {
    alignItems: 'center',
    backgroundColor: TONE_COLORS.danger.background,
    borderRadius: UI_SIZES.radius.medium,
    flexDirection: 'row',
    gap: UI_SIZES.spacing.small,
    padding: UI_SIZES.spacing.small,
  },
  errorText: {
    flex: 1,
  },
  loader: {
    paddingVertical: UI_SIZES.spacing.big,
  },
});

export type IntegratedEmptyKind =
  | 'timetable'
  | 'day'
  | 'homework'
  | 'todo'
  | 'grades'
  | 'evaluations'
  | 'notebook'
  | 'news'
  | 'menus';

const EMPTY_IMAGES: Record<IntegratedEmptyKind, SvgIconName> = {
  day: 'empty-timeline',
  evaluations: 'empty-evaluations',
  grades: 'empty-evaluations',
  homework: 'empty-homework',
  menus: 'empty-content',
  news: 'empty-news',
  notebook: 'empty-presences',
  timetable: 'empty-timeline',
  todo: 'empty-homework',
};

export const IntegratedEmpty = ({ kind }: { kind: IntegratedEmptyKind }) => (
  <View style={styles.empty}>
    <Svg name={EMPTY_IMAGES[kind]} width={EMPTY_IMAGE_SIZE} height={EMPTY_IMAGE_SIZE} />
    <BodyBoldText style={styles.emptyText}>{I18n.get(`edificepronote-integrated-empty-${kind}`)}</BodyBoldText>
  </View>
);

export const IntegratedErrorState = ({ error }: { error: IntegratedRequestError }) => (
  <View style={styles.error} accessible accessibilityRole="alert">
    <Svg
      name="ui-error"
      fill={TONE_COLORS.danger.accent}
      width={UI_SIZES.elements.icon.small}
      height={UI_SIZES.elements.icon.small}
    />
    <SmallText style={styles.errorText}>{I18n.get(errorI18nKey(error))}</SmallText>
  </View>
);

export const IntegratedLoader = () => (
  <View style={styles.loader} accessible accessibilityLabel={I18n.get('edificepronote-integrated-loading')}>
    <LoadingIndicator small />
  </View>
);
