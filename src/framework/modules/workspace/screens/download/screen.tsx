import * as React from 'react';
import { FlatList } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineModal, type ScreenPromiseParams, useScreenPromise } from '~/app/navigation-new';
import PrimaryButton from '~/framework/components/buttons/primary';
import { BodyText } from '~/framework/components/text';
import { WorkspaceFileListItem } from '~/framework/modules/workspace/components/file-list-item';
import { WorkspaceModalCard } from '~/framework/modules/workspace/components/modal-card';
import type { IFile } from '~/framework/modules/workspace/model';
import { I18n } from '~/util/i18n';

import styles from './styles';

export type WorkspaceDownloadParams = {
  files: IFile[];
};

const keyExtractor = (item: IFile) => item.id;
const renderItem = ({ item }: { item: IFile }) => <WorkspaceFileListItem item={item} isDisabled />;

/** Shows the files to download and asks to confirm. Gives `true` to `navigateAsync`, `undefined` if the user closes it. */
const WorkspaceDownloadModal = ({ route }: StaticScreenProps<ScreenPromiseParams<WorkspaceDownloadParams, true>>) => {
  const { resolve } = useScreenPromise(route);
  const onAction = React.useCallback(() => resolve(true), [resolve]);

  return (
    <WorkspaceModalCard testID="workspace-download">
      <BodyText>{I18n.get('workspace-filelist-modal-download-title')}</BodyText>
      <FlatList data={route.params.files} renderItem={renderItem} keyExtractor={keyExtractor} style={styles.fileList} />
      <PrimaryButton text={I18n.get('workspace-filelist-modal-download-action')} action={onAction} />
    </WorkspaceModalCard>
  );
};

export default defineModal({
  // No header: the title names the screen in the menu of the native back button of a screen above it
  options: () => ({
    animation: 'fade',
    headerShown: false,
    presentation: 'transparentModal',
    title: I18n.get('download-modal-inprogress'),
  }),
  screen: WorkspaceDownloadModal,
});
