import { NewsThreadItem } from '~/framework/modules/news/model';

export interface ThreadsSelectorProps {
  threads: NewsThreadItem[];
  /** The thread picked, or `undefined` when the one picked is picked again (all the threads). */
  onSelect: (id: number | undefined) => void;
}
