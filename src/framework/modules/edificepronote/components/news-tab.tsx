import * as React from 'react';
import { View } from 'react-native';

import { I18n } from '~/app/i18n';
import { BodyBoldText, CaptionText, SmallText } from '~/framework/components/text';
import { useIntegratedQuery } from '~/framework/modules/edificepronote/hooks/use-integrated-query';
import type { IntegratedNewsItem } from '~/framework/modules/edificepronote/service/types';
import { formatDay } from '~/framework/modules/edificepronote/utils/format';

import { AttachmentList } from './attachment-list';
import { SoftLabel } from './soft-label';
import { sharedStyles } from './styles';
import { IntegratedEmpty, IntegratedErrorState, IntegratedLoader } from './tab-states';

const NewsCard = ({ item }: { item: IntegratedNewsItem }) => {
  const paragraphs = item.content.split('\n').filter(Boolean);

  return (
    <View style={[sharedStyles.card, sharedStyles.cardPadded]}>
      <View style={sharedStyles.wrap}>
        <SoftLabel tone="neutral" text={item.category} />
        {item.kind === 'survey' ? <SoftLabel tone="info" text={I18n.get('edificepronote-integrated-news-survey')} /> : null}
        {!item.read ? <SoftLabel tone="warning" text={I18n.get('edificepronote-integrated-news-unread')} /> : null}
      </View>
      <View>
        <BodyBoldText accessibilityRole="header">{item.title ?? I18n.get('edificepronote-integrated-news-untitled')}</BodyBoldText>
        <CaptionText style={sharedStyles.muted}>{`${item.author} · ${formatDay(item.date)}`}</CaptionText>
      </View>
      {paragraphs.map((paragraph, index) => (
        <SmallText key={index}>{paragraph}</SmallText>
      ))}
      {item.kind === 'survey' ? (
        <CaptionText style={sharedStyles.muted}>{I18n.get('edificepronote-integrated-news-survey-hint')}</CaptionText>
      ) : null}
      {item.attachments.length > 0 ? <AttachmentList attachments={item.attachments} /> : null}
    </View>
  );
};

export const NewsTab = ({ child }: { child: number }) => {
  const { data, error, isPending } = useIntegratedQuery('news', { child });

  return (
    <View style={sharedStyles.stack}>
      {isPending ? <IntegratedLoader /> : null}
      {error ? <IntegratedErrorState error={error} /> : null}
      {data && data.items.length === 0 ? <IntegratedEmpty kind="news" /> : null}
      {data?.items.map(item => (
        <NewsCard key={item.id} item={item} />
      ))}
    </View>
  );
};
