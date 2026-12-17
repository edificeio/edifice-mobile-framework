import { ModuleType, NavigableModuleConfig } from '~/framework/util/moduleTool';

export default new NavigableModuleConfig<'stop3018', null>({
  displayAs: ModuleType.MYAPPS_WIDGET,
  entcoreScope: ['appregistry'],
  entcoreWidgetName: 'stop-3018-widget',
  hasRight: ({ matchingWidgets }) => matchingWidgets.length > 0,
  name: 'stop3018',
  storageName: 'stop3018',
});
