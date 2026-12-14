/**
 * Data model of « Aide aux devoirs »: what the service shows (parameters, resources, subjects) and the request of a callback.
 */
import type { Moment } from 'moment';

export interface Exclusion {
  start: Moment;
  end: Moment;
}

export interface ModuleParameters {
  messages: {
    body: string;
    days: string;
    descriptionLink: string;
    header: string;
    info: string;
    link: string;
    time: string;
    titleLink: string;
  };
  settings: {
    exclusions: Exclusion[];
    openingDays: {
      monday: boolean;
      tuesday: boolean;
      wednesday: boolean;
      thursday: boolean;
      friday: boolean;
      saturday: boolean;
      sunday: boolean;
    };
    openingTime: {
      start: Moment;
      end: Moment;
    };
  };
}

export interface Resource {
  id: string;
  name: string;
  pictureUrl: string;
  url: string;
  description: string;
}

/** A subject of the service (« matière »): its label, and its id on the server. */
export interface Service {
  label: string;
  value: number;
}

/** Who the callback is for: the user, or the child chosen by a parent. */
export interface RequestIdentity {
  className: string;
  firstName: string;
  lastName: string;
  structureName: string;
}

/** The request of a callback, as the user fills it. */
export interface RequestDraft {
  date: Moment;
  information: string;
  phoneNumber: string;
  service: Service;
  time: Moment;
}

/** The request of a callback, as it is sent. */
export type HomeworkAssistanceRequest = RequestDraft & RequestIdentity;
