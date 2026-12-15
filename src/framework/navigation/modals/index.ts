/**
 * Modals screens available globally
 */
import { ParamListBase } from '@react-navigation/native';

import type { RichEditorFormReduxNavParams } from '~/framework/components/inputs/rich-text/form/types';
import { AttachmentsImportScreenProps } from '~/framework/modules/mails/components/attachments/modal-import';

export enum ModalsRouteNames {
  AttachmentsImport = 'attachments-import',
  RichTextEditor = 'rich-editor',
}

export interface IModalsNavigationParams extends ParamListBase {
  [ModalsRouteNames.AttachmentsImport]: AttachmentsImportScreenProps.NavParams;
  [ModalsRouteNames.RichTextEditor]: RichEditorFormReduxNavParams;
}
