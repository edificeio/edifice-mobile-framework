/**
 * What the actions of `homework` share: the prefix of their types, and where the module is in the global state. They were given by
 * the former `module-config.ts` (`namespaceActionType`, `getState`); the values are the same.
 */
import type { IGlobalState } from '~/app/store';

/** Type of a redux action of `homework`: the module prefix, then the type (`HOMEWORK_TASKS`…). */
export const homeworkActionType = (type: string) => `HOMEWORK_${type}`;

/** The state of `homework` in the global state. */
export const getHomeworkState = (globalState: IGlobalState) => globalState.homework;
