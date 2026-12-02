import { DocumentPickerResponse } from '@react-native-documents/picker';

import { LocalFile } from '~/framework/util/fileHandler/models';
import { FileManagerError } from '~/framework/util/fileHandler/pickerErrors';
import { Asset, FileManagerConfigOverrideType } from '~/framework/util/fileHandler/types';

export type ImagePicked = Required<Pick<Asset, 'uri' | 'type' | 'fileName' | 'fileSize' | 'base64' | 'width' | 'height'>>;

export type DocumentPicked = Required<Pick<DocumentPickerResponse, 'uri'>> & {
  fileName: string;
  fileSize: number;
  type: string | undefined;
};

export interface MenuAction {
  // Shows the action as the selected one (a check mark), for menus that pick a value.
  checked?: boolean;
  disabled?: boolean;
  title: string;
  action: () => void;
  icon?: {
    ios: string;
    android: string;
  };
  destructive?: boolean;
  testID?: string;
}

export interface MenuActionProps {
  disabled?: boolean;
  title?: string;
  action: () => void;
}

export interface MenuPickerActionProps {
  callback: (
    document: ImagePicked | DocumentPicked | (ImagePicked | DocumentPicked)[],
    sourceType?: string,
  ) => Promise<void> | void;
}

export interface MenuPickerActionFmProps {
  callback: (files: LocalFile[] | LocalFile, sourceType?: string) => void | Promise<void>;
  configOverride?: FileManagerConfigOverrideType;
  onError?: (error: FileManagerError) => void;
}
