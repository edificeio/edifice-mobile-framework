/**
 * Open a module from anywhere in the tabs: « Mes applis », and later notifications, intents, deep links...
 */
import React from 'react';

import { CommonActions, TabActions, useNavigation } from '@react-navigation/native';

import { getModuleByName, isModuleAvailableForUser, useModulesRecord, useTabModules } from '~/app/module';
import { useSession } from '~/modules/auth/store/accounts';

import { getTabScreenName } from '../navigators/names';

/**
 * Opens a module, by its name (any name: from data too), if it can be opened: it is loaded, it has an entry in « Mes applis »
 * (`entries.myApps`), and the user can use it (`isModuleAvailableForUser`: `matchEntcoreApp`, `hasRight`…). Then:
 * - a module whose tab is in the tab bar: jumps to its tab (`JUMP_TO`), which shows the screen it is on (the route of its tab, unless
 *   the user went further). Its tab is there when the module has an `entries.tab` and is in the list of the tabs of the level
 *   of the theme (`useTabModules`);
 * - another one: navigates to the route of `entries.myApps` in the current tab.
 * Only from a screen of the tabs: the tab navigator is one of its parents, that handle the action. Not from a modal.
 * @returns `openModule(name)`, which gives `false` and does nothing if the module can't be opened.
 */
export const useOpenModule = () => {
  const navigation = useNavigation();
  const record = useModulesRecord();
  const session = useSession();
  const tabModules = useTabModules();
  return React.useCallback(
    (name: string): boolean => {
      // Loaded, with an entry in « Mes applis », and usable by the user (rights)
      const module = getModuleByName(record, name);
      if (module?.entries.myApps === undefined || session === undefined || !isModuleAvailableForUser(module, session)) return false;
      // Its tab exists: an `entries.tab`, in the list of the tabs of the level of the theme
      const tabModule = tabModules.find(tab => tab.name === module.name);
      navigation.dispatch(
        tabModule !== undefined
          ? TabActions.jumpTo(getTabScreenName(tabModule.name))
          : CommonActions.navigate(module.entries.myApps.route),
      );
      return true;
    },
    [navigation, record, session, tabModules],
  );
};
