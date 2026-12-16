import * as React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';

import { defineModal } from '~/app/navigation-new';
import { EmptyContentScreen } from '~/framework/components/empty-screens';
import { PageView } from '~/framework/components/page';
import ScrollView from '~/framework/components/scrollView';
import { ContentLoader } from '~/framework/hooks/loader';
import { mailsService } from '~/framework/modules/mails/service';
import HtmlContentView from '~/ui/HtmlContentView';

import styles from './styles';
import type { MailsDetailsOriginalContentScreenNavParams } from './types';

const MailsDetailsOriginalContentScreen = ({ route }: StaticScreenProps<MailsDetailsOriginalContentScreenNavParams>) => {
  const [content, setContent] = React.useState<string>('');
  const [error, setError] = React.useState<boolean>(false);

  const loadData = async () => {
    try {
      const mailData = await mailsService.mail.get({ id: route.params.id, originalFormat: true });
      setContent(mailData.body);
    } catch (e) {
      console.error(e);
    }
  };

  const renderContent = React.useCallback(() => {
    if (error) return <EmptyContentScreen />;
    return (
      <PageView>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
          <HtmlContentView
            testID="message-read-content"
            onHtmlError={() => setError(true)}
            html={content}
            opts={{ selectable: true }}
          />
        </ScrollView>
      </PageView>
    );
  }, [content, error]);

  return <ContentLoader loadContent={loadData} renderContent={renderContent} />;
};

export default defineModal({
  // No title, as before (`title: ''` would show the name of the route)
  options: () => ({ headerTitle: () => '', presentation: 'modal' }),
  screen: MailsDetailsOriginalContentScreen,
});
