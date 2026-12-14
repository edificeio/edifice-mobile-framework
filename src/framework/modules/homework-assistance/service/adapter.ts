/**
 * From the API formats to the model, and from the request to the body sent.
 */
import moment from 'moment';

import type {
  Exclusion,
  HomeworkAssistanceRequest,
  ModuleParameters,
  Resource,
  Service,
} from '~/framework/modules/homework-assistance/model';

import type { API } from './types';

const toExclusion = (data: API.Exclusion): Exclusion => ({
  end: moment(data.end, 'DD/MM/YYYY'),
  start: moment(data.start, 'DD/MM/YYYY'),
});

export const toParameters = (data: API.ParametersResponse): ModuleParameters => ({
  messages: {
    body: data.messages.body,
    days: data.messages.days,
    descriptionLink: data.messages.description_link,
    header: data.messages.header,
    info: data.messages.info,
    link: data.messages.link,
    time: data.messages.time,
    titleLink: data.messages.title_link,
  },
  settings: {
    exclusions: data.settings.exclusions.map(toExclusion),
    openingDays: {
      friday: data.settings.opening_days.friday,
      monday: data.settings.opening_days.monday,
      saturday: data.settings.opening_days.saturday,
      sunday: data.settings.opening_days.sunday,
      thursday: data.settings.opening_days.thursday,
      tuesday: data.settings.opening_days.tuesday,
      wednesday: data.settings.opening_days.wednesday,
    },
    openingTime: {
      end: moment(`${data.settings.opening_time.end.hour}:${data.settings.opening_time.end.minute}`, 'HH:mm'),
      start: moment(`${data.settings.opening_time.start.hour}:${data.settings.opening_time.start.minute}`, 'HH:mm'),
    },
  },
});

export const toResource = (data: API.ResourceResponse): Resource => ({
  description: data.description,
  id: data.idRessource,
  name: data.nomRessource,
  pictureUrl: data.urlVignette,
  url: data.urlAccesRessource,
});

export const toServices = (data: API.ServicesResponse): Service[] =>
  Object.entries(data).map(([label, value]) => ({ label, value }));

/** Body that asks for the callback. The keys keep the order the server always got. */
export const toCallbackBody = (request: HomeworkAssistanceRequest): API.CallbackBody => ({
  callback_date: request.date.format(),
  callback_time: {
    hour: request.time.format('HH'),
    minute: Number(request.time.format('mm')),
  },
  destination: request.phoneNumber,
  informations_complementaires: request.information,
  userdata: {
    classe: request.className,
    etablissement: request.structureName,
    matiere: request.service.label,
    nom: request.lastName,
    prenom: request.firstName,
    service: request.service.value,
  },
});

/**
 * Whether the server accepted the request (it already answered with a success HTTP code): refused only when it gives a status other
 * than `OK`, case ignored. The success response has not been seen (no platform to test on): a response without status is accepted,
 * as before the check existed (fiche, decision 11).
 */
export const isRequestAccepted = (response: Partial<API.CallbackResponse> | null | undefined): boolean =>
  typeof response?.status !== 'string' || response.status.toUpperCase() === 'OK';
