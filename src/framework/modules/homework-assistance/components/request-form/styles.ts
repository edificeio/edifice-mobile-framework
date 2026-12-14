import { StyleSheet } from 'react-native';

import { UI_SIZES } from '~/framework/components/constants';

export default StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: UI_SIZES.spacing.medium,
  },
  dropdownContainer: {
    marginBottom: UI_SIZES.spacing.medium,
  },
  errorAlert: {
    marginBottom: UI_SIZES.spacing.medium,
  },
  // Below the open lists of the dropdowns
  fields: {
    zIndex: -2,
  },
  informationInput: {
    height: 100,
    marginBottom: UI_SIZES.spacing.medium,
  },
  phoneNumberInput: {
    marginBottom: UI_SIZES.spacing.medium,
  },
  rowContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: UI_SIZES.spacing.medium,
  },
  // Below the open list of the dropdown of the children
  serviceDropdown: {
    zIndex: -1,
  },
  textMargin: {
    marginBottom: UI_SIZES.spacing.minor,
  },
});
