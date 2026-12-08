/**
 * Tabs of the tab bar, by level of the theme (1D / 2D): a choice of the app, not of the modules. Each module only says how its tab
 * looks (`entries.tab`); this list says which tabs are shown, and in which order (left to right).
 * The level is the one of the current theme, read once when the modules load (changing the theme restarts the app).
 * A name whose module has no `entries.tab` is not shown, with a warning (see `getTabModules`).
 */
import type { AllModulesNames } from '~/app/module/types';
import type { ThemeLevel } from '~/app/theme';

const tabs: Readonly<Record<ThemeLevel, readonly AllModulesNames[]>> = {
  // ToDo(homework-migration): replace 'cmodule' by 'homework', once `homework` is loaded (its name doesn't compile before)
  '1D': ['amodule', 'bmodule', 'cmodule', 'myapps'],
  '2D': ['amodule', 'bmodule', 'cmodule', 'myapps'],
};

export default tabs;
