import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';
import { useSelector } from 'react-redux';

import { defineModal, type ScreenPromiseParams, useScreenPromise } from '~/app/navigation-new';
import type { IGlobalState } from '~/app/store';
import PrimaryButton from '~/framework/components/buttons/primary';
import { BodyText } from '~/framework/components/text';
import { WorkspaceFolderSelector } from '~/framework/modules/workspace/components/folder-selector';
import { WorkspaceModalCard } from '~/framework/modules/workspace/components/modal-card';
import { Filter, type IFile } from '~/framework/modules/workspace/model';
import { getState } from '~/framework/modules/workspace/store';
import { I18n } from '~/util/i18n';

export type WorkspaceFolderPickerParams = {
  action: 'copy' | 'move';
  /** The folder of the files, and its filter. */
  filter: Filter;
  parentId: string;
  /** The files to copy or move: they can't be their own destination. */
  files: IFile[];
};

const TEXTS = {
  copy: { button: 'workspace-filelist-modal-copy-action', title: 'workspace-filelist-modal-copy-title' },
  move: { button: 'workspace-filelist-modal-move-action', title: 'workspace-filelist-modal-move-title' },
};

/**
 * Asks where to copy or move files, among the folders of « My documents ». Gives the id of the folder chosen to `navigateAsync`,
 * `undefined` if the user closes it. Without a choice, the destination is the folder highlighted: the folder of the files in
 * « My documents », its root otherwise.
 */
const WorkspaceFolderPickerModal = ({ route }: StaticScreenProps<ScreenPromiseParams<WorkspaceFolderPickerParams, string>>) => {
  const { resolve } = useScreenPromise(route);
  const { action, files, filter, parentId } = route.params;
  const folderTree = useSelector((state: IGlobalState) => getState(state).folderTree.data);
  const defaultDestination = filter === Filter.OWNER ? parentId : 'owner';
  const [destination, setDestination] = React.useState(defaultDestination);
  // A move to the folder the files are already in does nothing
  const isDisabled = action === 'move' && filter === Filter.OWNER && destination === parentId;
  const onAction = React.useCallback(() => resolve(destination), [destination, resolve]);

  return (
    <WorkspaceModalCard testID="workspace-folder-picker">
      <BodyText>{I18n.get(TEXTS[action].title)}</BodyText>
      <WorkspaceFolderSelector
        data={folderTree}
        defaultValue={defaultDestination}
        excludeData={files}
        onChangeValue={setDestination}
      />
      <PrimaryButton text={I18n.get(TEXTS[action].button)} action={onAction} disabled={isDisabled} />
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
  screen: WorkspaceFolderPickerModal,
});
