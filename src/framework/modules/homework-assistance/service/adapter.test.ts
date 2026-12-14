import moment from 'moment';

import type { HomeworkAssistanceRequest } from '~/framework/modules/homework-assistance/model';

import { isRequestAccepted, toCallbackBody, toParameters, toResource, toServices } from './adapter';
import type { API } from './types';

const request: HomeworkAssistanceRequest = {
  className: '6A',
  date: moment.parseZone('2026-12-15T00:00:00+01:00'),
  firstName: 'Alice',
  information: 'Fractions',
  lastName: 'Martin',
  phoneNumber: '+33612345678',
  service: { label: 'Mathématiques', value: 3 },
  structureName: 'Collège Jean Moulin',
  time: moment('17:05', 'HH:mm'),
};

describe('toCallbackBody', () => {
  it('gives the body of the request, in the order the server always got it', () => {
    expect(JSON.stringify(toCallbackBody(request))).toBe(
      '{"callback_date":"2026-12-15T00:00:00+01:00","callback_time":{"hour":"17","minute":5},"destination":"+33612345678",' +
        '"informations_complementaires":"Fractions","userdata":{"classe":"6A","etablissement":"Collège Jean Moulin",' +
        '"matiere":"Mathématiques","nom":"Martin","prenom":"Alice","service":3}}',
    );
  });
});

describe('isRequestAccepted', () => {
  it('accepts the status OK, case ignored', () => {
    expect(isRequestAccepted({ status: 'OK' })).toBe(true);
    expect(isRequestAccepted({ status: 'ok' })).toBe(true);
  });

  it('refuses any other status', () => {
    expect(isRequestAccepted({ status: 'KO' })).toBe(false);
    expect(isRequestAccepted({ status: 'error' })).toBe(false);
    expect(isRequestAccepted({ status: '' })).toBe(false);
  });

  it('accepts a response without status', () => {
    expect(isRequestAccepted({})).toBe(true);
    expect(isRequestAccepted(null)).toBe(true);
    expect(isRequestAccepted(undefined)).toBe(true);
  });
});

describe('toParameters', () => {
  const data: API.ParametersResponse = {
    messages: {
      body: 'body',
      days: 'days',
      description_link: 'description',
      header: 'header',
      info: 'info',
      link: 'https://forms.example/avis',
      time: 'time',
      title_link: 'title',
    },
    settings: {
      exclusions: [{ end: '02/01/2027', start: '20/12/2026' }],
      opening_days: { friday: true, monday: true, saturday: false, sunday: false, thursday: true, tuesday: true, wednesday: false },
      opening_time: { end: { hour: '20', minute: '00' }, start: { hour: '17', minute: '30' } },
    },
  };

  it('gives the messages with the names of the model', () => {
    expect(toParameters(data).messages).toEqual({
      body: 'body',
      days: 'days',
      descriptionLink: 'description',
      header: 'header',
      info: 'info',
      link: 'https://forms.example/avis',
      time: 'time',
      titleLink: 'title',
    });
  });

  it('reads the exclusions as days and the opening hours as times', () => {
    const { settings } = toParameters(data);
    expect(settings.exclusions[0].start.format('YYYY-MM-DD')).toBe('2026-12-20');
    expect(settings.exclusions[0].end.format('YYYY-MM-DD')).toBe('2027-01-02');
    expect(settings.openingTime.start.format('HH:mm')).toBe('17:30');
    expect(settings.openingTime.end.format('HH:mm')).toBe('20:00');
    expect(settings.openingDays.wednesday).toBe(false);
    expect(settings.openingDays.monday).toBe(true);
  });
});

describe('toResource', () => {
  it('gives the resource with the names of the model', () => {
    expect(
      toResource({
        description: 'Exercices',
        idRessource: 'r1',
        nomRessource: 'Maths en ligne',
        urlAccesRessource: 'https://maths.example',
        urlVignette: 'https://maths.example/logo.png',
      }),
    ).toEqual({
      description: 'Exercices',
      id: 'r1',
      name: 'Maths en ligne',
      pictureUrl: 'https://maths.example/logo.png',
      url: 'https://maths.example',
    });
  });
});

describe('toServices', () => {
  it('gives a subject by entry: its label, its id', () => {
    expect(toServices({ Anglais: 2, Mathématiques: 3 })).toEqual([
      { label: 'Anglais', value: 2 },
      { label: 'Mathématiques', value: 3 },
    ]);
  });
});
