import type { HomeworkAssistanceRootState } from './state';

export const selectHomeworkAssistanceParameters = (state: HomeworkAssistanceRootState) => state['homework-assistance'].parameters;
export const selectHomeworkAssistanceResources = (state: HomeworkAssistanceRootState) => state['homework-assistance'].resources;
export const selectHomeworkAssistanceServices = (state: HomeworkAssistanceRootState) => state['homework-assistance'].services;
