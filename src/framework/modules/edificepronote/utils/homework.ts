import type { IntegratedHomeworkList } from '~/framework/modules/edificepronote/service/types';

export const withHomeworkDone = (list: IntegratedHomeworkList, id: string, done: boolean): IntegratedHomeworkList => ({
  ...list,
  items: list.items.map(item => (item.id === id ? { ...item, done } : item)),
});
