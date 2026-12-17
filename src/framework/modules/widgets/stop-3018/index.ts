import { NavigableModule } from '~/framework/util/moduleTool';

import setUpStop3018HomeWidget from './home-widget';
import config from './module-config';
import getRoot from './navigation/navigator';

module.exports = new NavigableModule({ config, getRoot, reducer: () => null });

setUpStop3018HomeWidget();
