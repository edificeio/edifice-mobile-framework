import type { AuthActiveAccount } from '~/modules/auth/model';

export namespace HomeworkTaskListTemplate {
  /**
   * Params of the screen that shows the template, read by `useRoute()`.
   */
  export type NavParams = {
    // ToDo(homework-migration): never given by any screen (dead code ported as is). To check with `/sanitize-module`
    createdEntryId?: string;
  };

  export interface Props {
    /** The diary whose tasks are shown. Its tasks (and its information: title, rights) are fetched by the template. */
    diaryId: string;
    session: AuthActiveAccount;
  }
}
