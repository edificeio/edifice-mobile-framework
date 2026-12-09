import { decode } from 'html-entities';

import { RichContentAttachment } from '~/framework/components/inputs/rich-text/native-viewer/types';
import { I18n } from '~/util/i18n';

import { getAttributes } from './html-tokenizer';
import { getAbsoluteUrl, LINK_TAG_REGEX, STRIP_TAGS_REGEX } from './parser';

export interface RichContentLink {
  text: string;
  url: string;
}

const LINE_BREAK_TAG_REGEX = /<(?:br|\/p|\/div|\/li|\/h[1-6])\b[^>]*>/gi;
const WHITESPACES_REGEX = /\s+/g;

/** Text of an html fragment as read by screen readers: tags removed, entities decoded, whitespaces collapsed. */
export const getPlainText = (html: string): string =>
  decode(html.replace(LINE_BREAK_TAG_REGEX, ' ').replace(STRIP_TAGS_REGEX, '')).replace(WHITESPACES_REGEX, ' ').trim();

/** Links (`<a href>`) of an html fragment, with their text, or their url when they have no text. */
export const getLinks = (html: string, platformUrl?: string): RichContentLink[] =>
  Array.from(html.matchAll(LINK_TAG_REGEX))
    .map(([, rawAttributes, innerHtml]) => ({ attributes: getAttributes(rawAttributes), innerHtml }))
    .filter(({ attributes }) => attributes.href)
    .map(({ attributes, innerHtml }) => {
      const url = getAbsoluteUrl(decode(attributes.href), platformUrl);
      return { text: getPlainText(innerHtml) || url, url };
    });

const getAttachmentTypeKey = (mime?: string): string => {
  if (!mime) return 'richtextviewer-filetype-file';
  if (mime === 'application/pdf') return 'richtextviewer-filetype-pdf';
  if (mime.startsWith('image/')) return 'richtextviewer-filetype-image';
  if (mime.startsWith('audio/')) return 'richtextviewer-filetype-audio';
  if (mime.startsWith('video/')) return 'richtextviewer-filetype-video';
  return 'richtextviewer-filetype-file';
};

/** Name of an attachment for screen readers: file name and readable type (the size is not in the html). */
export const getAttachmentAccessibilityLabel = ({ mime, name }: RichContentAttachment): string =>
  I18n.get('richtextviewer-attachment-a11y', { name, type: I18n.get(getAttachmentTypeKey(mime)) });
