/**
 * Modals screens available globally
 */
import { ParamListBase } from '@react-navigation/native';

import type { RichEditorFormReduxNavParams } from '~/framework/components/inputs/rich-text/form/types';

export enum ModalsRouteNames {
  RichTextEditor = 'rich-editor',
}

export interface IModalsNavigationParams extends ParamListBase {
  [ModalsRouteNames.RichTextEditor]: RichEditorFormReduxNavParams;
}
