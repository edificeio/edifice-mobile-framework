import React from 'react';

import { Action } from 'redux';

import { EntModule } from '~/app/module-toolkit';
import { setModalModeForRoutes } from '~/framework/navigation/hideTabBarAndroid';

import reducer, { type TimelineState } from './reducer';
import { TimelineFiltersScreen, TimelineFiltersScreenOptions } from './screens/timeline-filters-screen';
import TimelineScreen, { TimelineScreenOptions } from './screens/timeline-screen';
import { preferences, storage, TimelinePreferencesData, TimelineStorageData } from './storage';

export default new EntModule<
  'timeline',
  { 'timeline': { reloadWithNewSettings?: boolean }; 'timeline/filters': undefined },
  TimelineState,
  Action,
  TimelineStorageData,
  TimelinePreferencesData
>(
  {
    entries: {
      home: {
        route: 'timeline',
        tab: {
          iconActive: 'home-fill',
          iconInactive: 'home-outline',
          testId: 'tabbar-timeline',
        },
      },
    },
    entTrackingName: 'Timeline',
    matchEntcoreApp: 'Timeline',
    name: 'timeline',
    redux: { reducer },
    scope: ['timeline', 'userbook'],
    storage: { account: preferences, device: storage, namespace: 'timeline' },
  },
  Stack => (
    <>
      <Stack.Screen name="timeline" component={TimelineScreen} options={TimelineScreenOptions} initialParams={{}} />
      <Stack.Screen name="timeline/filters" component={TimelineFiltersScreen} options={TimelineFiltersScreenOptions} />
    </>
  ),
);

setModalModeForRoutes(['timeline/filters']);
