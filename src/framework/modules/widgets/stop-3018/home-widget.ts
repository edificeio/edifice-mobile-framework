import * as React from 'react';

import { AuthActiveAccount } from '~/framework/modules/auth/model';
import { addHomeWidget } from '~/framework/modules/widgets/home-section';
import { Stop3018Widget } from '~/framework/modules/widgets/stop-3018/components/home-widget';
import { isModuleAvailable } from '~/framework/util/moduleTool';
import { timelineWidgets } from '~/framework/util/timelineWorkflows';

import moduleConfig from './module-config';

const isVisible = (session: AuthActiveAccount) =>
  timelineWidgets.get().some(module => module.config.name === moduleConfig.name && isModuleAvailable(module, session));

export default function setUpStop3018HomeWidget() {
  addHomeWidget({
    displayOrder: 400,
    isVisible,
    name: 'stop-3018',
    renderComponent: session => React.createElement(Stop3018Widget, { session }),
  });
}
