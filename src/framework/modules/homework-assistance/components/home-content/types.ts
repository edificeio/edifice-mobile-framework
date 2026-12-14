import type { ModuleParameters, Resource } from '~/framework/modules/homework-assistance/model';

export interface HomeworkAssistanceHomeContentProps {
  messages: ModuleParameters['messages'];
  onRequest: () => void;
  resources: Resource[];
}
