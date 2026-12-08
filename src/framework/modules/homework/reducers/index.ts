/*
  Reducers for Homework app.
*/
import { combineReducers } from 'redux';

import diaryList from './diaryList';
import tasks from './tasks';

export const reducer = combineReducers({
  diaryList,
  tasks,
});

export default reducer;
