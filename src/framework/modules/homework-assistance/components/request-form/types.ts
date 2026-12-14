import type { ModuleParameters, RequestDraft, Service } from '~/framework/modules/homework-assistance/model';
import type { ChildChoice } from '~/framework/modules/homework-assistance/model/business';

export interface HomeworkAssistanceRequestFormProps {
  /** The children a parent can make the request for; `undefined` for any other user. */
  childChoices?: ChildChoice[];
  /** Sends the request, for the child chosen by a parent; it handles its own errors. */
  onSubmit: (draft: RequestDraft, child?: ChildChoice) => Promise<void>;
  parameters: ModuleParameters;
  services: Service[];
}
