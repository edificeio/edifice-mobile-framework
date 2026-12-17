import * as React from 'react';

import { useSelector } from 'react-redux';

import { I18n } from '~/app/i18n';
import { modalScreenOptions } from '~/app/navigation/util';
import { RichEditorForm } from '~/framework/components/rich-text/editor';
import { selectors } from '~/framework/modules/wiki/store';

import styles from './styles';
import type { WikiEditScreen as WikiEditScreenTypes } from './types';

const UPLOAD_PARAMS = { parent: 'protected' } as const;

export const WikiEditScreenOptions = modalScreenOptions('fullScreenModal', () => ({
  title: I18n.get('wiki-edit-title'),
}));

export default function WikiEditScreen({
  route: {
    params: { pageId },
  },
}: Readonly<WikiEditScreenTypes.AllProps>) {
  // The page is already loaded in the store by the reader, which opens this screen.
  const page = useSelector(selectors.page(pageId));
  const [, setContent] = React.useState(page.content);

  // TODO: save the content with `service.page.update` once the backend provides the endpoint.
  // Until then, nothing is sent: the screen only shows how the editor handles the content.
  return (
    <RichEditorForm
      topForm={null}
      initialContentHtml={page.content}
      uploadParams={UPLOAD_PARAMS}
      onChangeText={setContent}
      pageStyle={styles.page}
      testID="wiki-edit-content"
    />
  );
}
