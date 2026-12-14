import type { ModuleParameters, Resource, Service } from '~/framework/modules/homework-assistance/model';
import { createAsyncActionCreators, createAsyncActionTypes } from '~/framework/util/redux/async';

/** Type of a redux action of `homework-assistance`: the module prefix (unchanged since the former `module-config.ts`), then the type. */
const actionType = (type: string) => `HOMEWORK_ASSISTANCE_${type}`;

export const homeworkAssistanceActionTypes = {
  parameters: createAsyncActionTypes(actionType('PARAMETERS')),
  resources: createAsyncActionTypes(actionType('RESOURCES')),
  services: createAsyncActionTypes(actionType('SERVICES')),
};

export const homeworkAssistanceActions = {
  parameters: createAsyncActionCreators<ModuleParameters | undefined>(homeworkAssistanceActionTypes.parameters),
  resources: createAsyncActionCreators<Resource[]>(homeworkAssistanceActionTypes.resources),
  services: createAsyncActionCreators<Service[]>(homeworkAssistanceActionTypes.services),
};
