import moment from 'moment';

import type { ModuleParameters } from '~/framework/modules/homework-assistance/model';
import { AccountType } from '~/modules/auth/model';

import {
  canSendHomeworkAssistanceRequest,
  getChildChoices,
  getIsDateValid,
  getRequestIdentity,
  SEND_REQUEST_RIGHT,
} from './business';

describe('canSendHomeworkAssistanceRequest', () => {
  it('needs the workflow right', () => {
    expect(canSendHomeworkAssistanceRequest([{ name: 'other' }, { name: SEND_REQUEST_RIGHT }])).toBe(true);
    expect(canSendHomeworkAssistanceRequest([{ name: 'other' }])).toBe(false);
    expect(canSendHomeworkAssistanceRequest([])).toBe(false);
  });
});

describe('getIsDateValid', () => {
  // Monday to Friday but Wednesday, 17:30 to 20:00, closed from Saturday 2026-12-19 to Sunday 2027-01-03
  const parameters = {
    settings: {
      exclusions: [{ end: moment('2027-01-03'), start: moment('2026-12-19') }],
      openingDays: { friday: true, monday: true, saturday: false, sunday: false, thursday: true, tuesday: true, wednesday: false },
      openingTime: { end: moment('20:00', 'HH:mm'), start: moment('17:30', 'HH:mm') },
    },
  } as ModuleParameters;
  const at = (time: string) => moment(time, 'HH:mm');

  it('accepts an opening day, in the opening hours, bounds included', () => {
    expect(getIsDateValid(parameters, moment('2026-12-15'), at('18:00'))).toBe(true); // Tuesday
    expect(getIsDateValid(parameters, moment('2026-12-15'), at('17:30'))).toBe(true);
    expect(getIsDateValid(parameters, moment('2026-12-15'), at('20:00'))).toBe(true);
  });

  it('refuses a closed day of the week', () => {
    expect(getIsDateValid(parameters, moment('2026-12-16'), at('18:00'))).toBe(false); // Wednesday
  });

  it('refuses a day of an exclusion, its first and last days included', () => {
    expect(getIsDateValid(parameters, moment('2026-12-21'), at('18:00'))).toBe(false); // Monday, excluded
    expect(getIsDateValid(parameters, moment('2027-01-04'), at('18:00'))).toBe(true); // Monday, after
  });

  it('refuses a time out of the opening hours', () => {
    expect(getIsDateValid(parameters, moment('2026-12-15'), at('17:29'))).toBe(false);
    expect(getIsDateValid(parameters, moment('2026-12-15'), at('20:01'))).toBe(false);
  });
});

describe('getChildChoices', () => {
  const child = { classesNames: ['6A'], displayName: 'Alice Martin', firstName: 'Alice', id: 'c1', lastName: 'Martin' };

  it('gives the children of a parent, of every structure, with their full name', () => {
    const choices = getChildChoices({
      children: [{ children: [child], structureName: 'Collège' }],
      type: AccountType.Relative,
    } as Parameters<typeof getChildChoices>[0]);
    expect(choices).toEqual([{ ...child, label: 'Alice Martin', structureName: 'Collège', value: 'c1' }]);
  });

  it('gives nothing for any other user', () => {
    expect(getChildChoices({ type: AccountType.Student } as Parameters<typeof getChildChoices>[0])).toBeUndefined();
  });
});

describe('getRequestIdentity', () => {
  const user = {
    classes: ['3B', '4C'],
    firstName: 'Paul',
    lastName: 'Durand',
    structures: [{ id: 's1', name: 'Lycée' }],
  } as Parameters<typeof getRequestIdentity>[0];

  it('gives the user, with his first class and structure', () => {
    expect(getRequestIdentity(user)).toEqual({ className: '3B', firstName: 'Paul', lastName: 'Durand', structureName: 'Lycée' });
  });

  it('gives the name of the child, with the class and structure of the user', () => {
    expect(getRequestIdentity(user, { firstName: 'Alice', lastName: 'Martin' })).toEqual({
      className: '3B',
      firstName: 'Alice',
      lastName: 'Martin',
      structureName: 'Lycée',
    });
  });

  it('gives empty class and structure when the user has an empty list of them', () => {
    expect(
      getRequestIdentity({ classes: [], firstName: 'Paul', lastName: 'Durand', structures: [] } as Parameters<
        typeof getRequestIdentity
      >[0]),
    ).toEqual({ className: '', firstName: 'Paul', lastName: 'Durand', structureName: '' });
  });

  it('gives empty class and structure when the user has none', () => {
    expect(getRequestIdentity({ firstName: 'Paul', lastName: 'Durand' } as Parameters<typeof getRequestIdentity>[0])).toEqual({
      className: '',
      firstName: 'Paul',
      lastName: 'Durand',
      structureName: '',
    });
  });
});
