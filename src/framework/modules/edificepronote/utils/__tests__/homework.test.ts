import type { IntegratedHomework, IntegratedHomeworkList } from '~/framework/modules/edificepronote/service/types';
import { withHomeworkDone } from '~/framework/modules/edificepronote/utils/homework';

const homework = (id: string, done: boolean): IntegratedHomework => ({
  attachments: [],
  color: null,
  description: '',
  difficulty: 'none',
  done,
  dueDate: '2026-03-02T08:00:00',
  id,
  ids: [id],
  length: null,
  subject: 'Mathématiques',
  themes: [],
});

describe('withHomeworkDone', () => {
  const list: IntegratedHomeworkList = {
    items: [homework('first', false), homework('second', false)],
    weekNumber: 27,
    weekStart: '2026-03-02T00:00:00',
  };

  it('ticks one homework and leaves the list it comes from untouched', () => {
    const ticked = withHomeworkDone(list, 'second', true);

    expect(ticked.items.map(({ done }) => done)).toEqual([false, true]);
    expect(list.items.map(({ done }) => done)).toEqual([false, false]);
    expect(ticked.weekNumber).toBe(27);
  });

  it('changes nothing for an unknown homework', () => {
    expect(withHomeworkDone(list, 'unknown', true)).toEqual(list);
  });
});
