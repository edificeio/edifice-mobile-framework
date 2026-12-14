/**
 * Redux store of « Aide aux devoirs » (see `HomeworkAssistanceState`). Each part is emptied when the session ends.
 */
import { combineReducers } from 'redux';

import type { ModuleParameters, Resource, Service } from '~/framework/modules/homework-assistance/model';
import { createSessionAsyncReducer } from '~/framework/util/redux/async';

import { homeworkAssistanceActionTypes } from './action-creators';

const reducer = combineReducers({
  parameters: createSessionAsyncReducer<ModuleParameters | undefined>(undefined, homeworkAssistanceActionTypes.parameters),
  resources: createSessionAsyncReducer<Resource[]>([], homeworkAssistanceActionTypes.resources),
  services: createSessionAsyncReducer<Service[]>([], homeworkAssistanceActionTypes.services),
});

export default reducer;

export * from './action-creators';
export * from './selectors';
export * from './state';
