import * as React from 'react';
import { TextInput } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineModal, type ScreenPromiseParams, useScreenPromise } from '~/app/navigation-new';
import PrimaryButton from '~/framework/components/buttons/primary';
import { BodyText } from '~/framework/components/text';
import { WorkspaceModalCard } from '~/framework/modules/workspace/components/modal-card';
import { splitFileName } from '~/framework/modules/workspace/model/business';
import { I18n } from '~/util/i18n';

import styles from './styles';

export type WorkspaceNamePromptParams = {
  action: 'createFolder' | 'rename';
  /** The current name of the file to rename. */
  name?: string;
};

const TEXTS = {
  createFolder: { button: 'workspace-filelist-modal-createfolder-action', title: 'workspace-filelist-modal-createfolder-title' },
  rename: { button: 'workspace-filelist-modal-rename-action', title: 'workspace-filelist-modal-rename-title' },
};

/**
 * Asks the name of a new folder, or the new name of a file (its extension is kept: the user only edits what comes before). Gives the
 * name to `navigateAsync`, `undefined` if the user closes it.
 */
const WorkspaceNamePromptModal = ({ route }: StaticScreenProps<ScreenPromiseParams<WorkspaceNamePromptParams, string>>) => {
  const { resolve } = useScreenPromise(route);
  const { action, name } = route.params;
  const [{ base: initialValue, extension }] = React.useState(() =>
    action === 'rename' && name !== undefined ? splitFileName(name) : { base: '', extension: '' },
  );
  const [value, setValue] = React.useState(initialValue);
  const onAction = React.useCallback(() => resolve(value + extension), [extension, resolve, value]);

  return (
    <WorkspaceModalCard testID="workspace-name-prompt">
      <BodyText>{I18n.get(TEXTS[action].title)}</BodyText>
      <TextInput value={value} onChangeText={setValue} autoFocus={action === 'createFolder'} style={styles.textInput} />
      <PrimaryButton text={I18n.get(TEXTS[action].button)} action={onAction} disabled={value === ''} />
    </WorkspaceModalCard>
  );
};

export default defineModal({
  // No header: the title names the screen in the menu of the native back button of a screen above it
  options: ({ route }) => ({
    animation: 'fade',
    headerShown: false,
    presentation: 'transparentModal',
    title: I18n.get(TEXTS[route.params.action].title),
  }),
  screen: WorkspaceNamePromptModal,
});
