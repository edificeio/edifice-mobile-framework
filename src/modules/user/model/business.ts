/**
 * Rules of the module `user`. What they need to know of the app (rights of the session, themes of the brand) is given to them.
 */

/** Workflow right that lets the user choose the theme of the app. */
export const SWITCH_THEME_RIGHT = 'org.entcore.directory.controllers.UserBookController|userBookSwitchTheme';

/**
 * Whether the user can choose the theme of the app: the brand has more than one theme, and the user has the workflow right
 * (`authorizedActions` of the session).
 */
export const canSwitchTheme = (authorizedActions: readonly { name: string }[], themeCount: number): boolean =>
  themeCount > 1 && authorizedActions.some(action => action.name === SWITCH_THEME_RIGHT);
