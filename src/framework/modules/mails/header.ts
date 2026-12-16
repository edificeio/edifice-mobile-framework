/**
 * Header of the screens of the module: their menus (`PopupMenu` before the switch) as menus of the header.
 */
import { type HeaderMenuIcon, menuAction } from '~/app/navigation-new';
import type { MenuAction } from '~/framework/components/menus/actions';

type SFSymbolName = Extract<HeaderMenuIcon['ios'], { type: 'sfSymbol' }>['name'];

/**
 * An action of a menu of the framework, as an entry of a menu of the header (`headerMenu`). Its `testID` identifies it in the menu:
 * every action of the module gives one. Same as `toHeaderMenuAction` of `workspace` (later.md: a candidate for the framework).
 */
export const toHeaderMenuAction = ({ action, destructive, disabled, icon, testID, title }: MenuAction) =>
  menuAction({
    destructive,
    disabled,
    // The legacy menus name the SF Symbols with a `string`
    icon: icon ? { android: icon.android, ios: { name: icon.ios as SFSymbolName, type: 'sfSymbol' } } : undefined,
    label: title,
    onPress: action,
    testID: testID ?? '',
  });
