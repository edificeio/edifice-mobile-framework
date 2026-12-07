import { EntModule } from '~/app/module';

import { intents } from './intents';
import workspaceDownloadModal from './screens/download';
import workspaceFileListScreen from './screens/file-list';
import workspaceFolderPickerModal from './screens/folder-picker';
import workspaceNamePromptModal from './screens/name-prompt';
import reducer from './store';

export default new EntModule({
  entries: {
    myApps: { route: 'workspace' },
  },
  entTrackingName: 'Workspace',
  fileManager: {
    upload: {
      allow: ['image', 'video', 'document'],
      multiple: true,
      sources: ['camera', 'gallery', 'documents'],
    },
  } as const,
  intents,
  matchEntcoreApp: 'Espace documentaire',
  modals: {
    'workspace/download': workspaceDownloadModal,
    'workspace/folder-picker': workspaceFolderPickerModal,
    'workspace/name-prompt': workspaceNamePromptModal,
  },
  name: 'workspace',
  redux: { reducer },
  scope: ['workspace'],
  screens: {
    workspace: workspaceFileListScreen,
  },
});
