import * as React from 'react';

import { useSelector } from 'react-redux';

import { I18n } from '~/app/i18n';
import { modalScreenOptions } from '~/app/navigation/util';
import moduleConfig from '~/framework/modules/home/module-config';
import { registeredNotificationTypesData } from '~/framework/modules/home/reducer/notif-definitions/selectors';
import { buildFilterItems } from '~/framework/modules/home/screens/notification-filters/items';
import { getSentNotificationsFilters, setSentNotificationsFilters } from '~/framework/modules/home/storage';
import NotificationFiltersTemplate, {
  NotificationFilterSelection,
  saveFiltersAction,
} from '~/framework/modules/home/templates/notification-filters';
import { selectAggregatedApps } from '~/framework/modules/myapps/reducer';

import type { HomeSentNotificationFiltersScreen } from './types';

const LABELS_I18N = {
  description: 'user-sentnotifications-filters-description',
  leaveAlertText: 'timeline-filters-leavealert-text',
  leaveAlertTitle: 'timeline-filters-leavealert-title',
  selectAll: 'timeline-filters-all',
  selectedCount: 'timeline-filters-selected',
};

export const HomeSentNotificationFiltersScreenOptions = modalScreenOptions('fullScreenModal', () => ({
  headerRight: saveFiltersAction(true),
  title: I18n.get('timeline-filters-title'),
}));

export default function HomeSentNotificationFiltersScreen({ navigation }: Readonly<HomeSentNotificationFiltersScreen.AllProps>) {
  const availableFilters = useSelector(state => moduleConfig.getState(state).notifDefinitions.notifFilters.data);
  const appsByName = useSelector(selectAggregatedApps);
  const notifTypes = useSelector(registeredNotificationTypesData);

  const items = React.useMemo(
    () => buildFilterItems(availableFilters, appsByName, notifTypes),
    [appsByName, availableFilters, notifTypes],
  );

  const initialStateRef = React.useRef(getSentNotificationsFilters(items.map(({ id }) => id)));
  const [data, setData] = React.useState(initialStateRef.current);

  const saveFilters = React.useCallback(
    async (selection: NotificationFilterSelection) => {
      setSentNotificationsFilters(selection);
      setData(selection);
      requestAnimationFrame(() => {
        navigation.goBack();
      });
    },
    [navigation],
  );

  return (
    <NotificationFiltersTemplate
      items={items}
      labelsI18n={LABELS_I18N}
      navigation={navigation}
      onSave={saveFilters}
      initialState={data}
    />
  );
}
