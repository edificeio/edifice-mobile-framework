import * as React from 'react';
import { AccessibilityActionEvent, View } from 'react-native';

import { EnrichedText, OnLinkPressEvent } from 'react-native-enriched-html';

import { ENRICHED_TEXT_HTML_STYLE } from '~/framework/components/inputs/rich-text/native-viewer/styles';
import { getLinks, getPlainText } from '~/framework/components/inputs/rich-text/native-viewer/utils/accessibility';
import { I18n } from '~/util/i18n';

import { HtmlSegmentProps } from './types';

const LINK_ACTION_PREFIX = 'open-link-';

/**
 * Text segment of a rich content. `EnrichedText` does not expose its links to VoiceOver (custom attributes on iOS),
 * so a segment with links is read as one element whose links are accessibility actions (rotor « Actions », TalkBack actions menu).
 */
const HtmlSegment = ({ html, onOpenLink, platformUrl, textStyle }: Readonly<HtmlSegmentProps>) => {
  const links = React.useMemo(() => getLinks(html, platformUrl), [html, platformUrl]);
  const plainText = React.useMemo(() => (links.length ? getPlainText(html) : ''), [html, links.length]);
  const accessibilityActions = React.useMemo(
    () =>
      links.map((link, linkIndex) => ({
        label: I18n.get('richtextviewer-openlink-a11y', { text: link.text }),
        name: `${LINK_ACTION_PREFIX}${linkIndex}`,
      })),
    [links],
  );

  const onLinkPress = React.useCallback(({ url }: OnLinkPressEvent) => onOpenLink(url), [onOpenLink]);
  const onAccessibilityAction = React.useCallback(
    ({ nativeEvent }: AccessibilityActionEvent) => {
      const link = links[Number(nativeEvent.actionName.replace(LINK_ACTION_PREFIX, ''))];
      if (link) onOpenLink(link.url);
    },
    [links, onOpenLink],
  );

  const text = (
    <EnrichedText style={textStyle} htmlStyle={ENRICHED_TEXT_HTML_STYLE} onLinkPress={onLinkPress}>
      {html}
    </EnrichedText>
  );
  if (!links.length) return text;

  return (
    <View
      accessible
      accessibilityLabel={plainText}
      accessibilityHint={
        links.length === 1
          ? I18n.get('richtextviewer-link-a11yhint')
          : I18n.get('richtextviewer-links-a11yhint', { count: links.length })
      }
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={onAccessibilityAction}>
      {text}
    </View>
  );
};

export default React.memo(HtmlSegment);
