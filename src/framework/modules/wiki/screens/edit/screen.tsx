import * as React from 'react';
import { Keyboard } from 'react-native';

import { NativeStackHeaderItemCustom, NativeStackHeaderItemProps } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';

import { I18n } from '~/app/i18n';
import { headerAction, modalScreenOptions } from '~/app/navigation/util';
import { IGlobalState } from '~/app/store';
import { LoadingIndicator } from '~/framework/components/loading';
import { RichEditorForm } from '~/framework/components/rich-text/editor';
import toast from '~/framework/components/toast';
import service from '~/framework/modules/wiki/service';
import { actions, selectors, WikiPageAction } from '~/framework/modules/wiki/store';

import styles from './styles';
import type { WikiEditScreen as WikiEditScreenTypes } from './types';

const UPLOAD_PARAMS = { parent: 'protected' } as const;

export const WikiEditScreenOptions = modalScreenOptions('fullScreenModal', () => ({
  title: I18n.get('wiki-edit-title'),
}));

export default function WikiEditScreen({
  navigation,
  route: {
    params: { pageId, resourceId },
  },
}: Readonly<WikiEditScreenTypes.AllProps>) {
  const dispatch = useDispatch<ThunkDispatch<IGlobalState, object, WikiPageAction>>();
  // The page is already loaded in the store by the reader, which opens this screen.
  const page = useSelector(selectors.page(pageId));
  // Kept as it was on opening: the editor resets itself when its initial content changes, which the refresh after saving would do.
  const [initialContent] = React.useState(page.content);
  const [content, setContent] = React.useState(initialContent);
  const [saving, setSaving] = React.useState(false);

  const refreshPage = React.useCallback(async () => {
    try {
      dispatch(actions.loadPage(resourceId, await service.page.get({ id: resourceId, pageId })));
    } catch (e) {
      // The page is saved at this point: a failed refresh must not be reported as a failed save.
      console.error('Error while refreshing wiki page', e);
    }
  }, [dispatch, pageId, resourceId]);

  const onSave = React.useCallback(async () => {
    Keyboard.dismiss();
    try {
      setSaving(true);
      await service.page.update(
        { id: resourceId, pageId },
        { content: content.trim(), isVisible: page.isVisible, title: page.title },
      );
      await refreshPage();
      navigation.goBack();
      toast.showSuccess(I18n.get('wiki-edit-success'));
    } catch (e) {
      console.error('Error while saving wiki page', e);
      toast.showError();
      setSaving(false);
    }
  }, [content, navigation, page.isVisible, page.title, pageId, refreshPage, resourceId]);

  const canSave = content.trim().length > 0 && content !== initialContent;

  React.useEffect(() => {
    const saveItem = (props: NativeStackHeaderItemProps): NativeStackHeaderItemCustom =>
      saving
        ? {
            element: <LoadingIndicator small customColor={props.tintColor} customStyle={styles.headerLoader} />,
            type: 'custom',
          }
        : headerAction({ disabled: !canSave, icon: 'ui-save', onPress: onSave, testID: 'wiki-edit-header-save' }, props);
    navigation.setOptions({
      headerRight: props => saveItem(props).element,
      unstable_headerRightItems: props => [saveItem(props)],
    });
  }, [canSave, navigation, onSave, saving]);

  return (
    <RichEditorForm
      topForm={null}
      initialContentHtml={initialContent}
      uploadParams={UPLOAD_PARAMS}
      onChangeText={setContent}
      saving={saving}
      pageStyle={styles.page}
      testID="wiki-edit-content"
    />
  );
}
