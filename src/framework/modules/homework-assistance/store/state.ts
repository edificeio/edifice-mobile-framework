import type { ModuleParameters, Resource, Service } from '~/framework/modules/homework-assistance/model';
import type { AsyncState } from '~/framework/util/redux/async';

/**
 * State of « Aide aux devoirs »: what the home and the request screens share. The dates of the parameters are `Moment` objects,
 * not serializable (fiche, decision 6).
 */
export interface HomeworkAssistanceState {
  parameters: AsyncState<ModuleParameters | undefined>;
  resources: AsyncState<Resource[]>;
  services: AsyncState<Service[]>;
}

/** The part of the global state that the module reads. */
export interface HomeworkAssistanceRootState {
  'homework-assistance': HomeworkAssistanceState;
}
