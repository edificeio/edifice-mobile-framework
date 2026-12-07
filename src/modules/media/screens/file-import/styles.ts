import { StyleSheet } from 'react-native';

import theme from '~/app/theme';
import { getScaleWidth, UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  addFilesResults: {
    paddingBottom: UI_SIZES.screen.bottomInset,
    paddingHorizontal: UI_SIZES.spacing.medium,
  },
  addFilesResultsFile: {
    flex: 1,
    justifyContent: 'center',
  },
  addFilesResultsItem: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: UI_SIZES.spacing.minor,
  },
  addFilesResultsType: {
    alignItems: 'center',
    aspectRatio: 1,
    borderRadius: UI_SIZES.radius.card,
    justifyContent: 'center',
    marginRight: UI_SIZES.spacing.minor,
    width: getScaleWidth(36),
  },
  addFilesResultsTypeFailed: {
    backgroundColor: theme.palette.status.failure.pale,
  },
  addFilesResultsTypePending: {
    backgroundColor: theme.palette.complementary.green.pale,
  },
  h22: {
    height: 22,
    marginBottom: 0,
  },
  infoBubble: {
    marginBottom: UI_SIZES.spacing.minor,
  },
  placeholder: { padding: UI_SIZES.spacing.minor },
  placeholderMedia: {
    borderRadius: UI_SIZES.radius.card,
  },
  placeholderRow: {
    alignItems: 'center',
    columnGap: UI_SIZES.spacing.minor,
    flexDirection: 'row',
    padding: UI_SIZES.spacing.minor,
  },
  removeButton: {
    marginLeft: UI_SIZES.spacing.small,
  },
});
