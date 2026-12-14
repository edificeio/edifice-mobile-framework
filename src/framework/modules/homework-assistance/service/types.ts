/**
 * Formats of the API of « Aide aux devoirs ». They don't leave `service/`: the service takes and gives types of the model (see
 * `adapter.ts`).
 */
export namespace API {
  /** A period when the service is closed; dates as `DD/MM/YYYY`. */
  export interface Exclusion {
    start: string;
    end: string;
  }

  interface Time {
    hour: string;
    minute: string;
  }

  /** Response of `GET /homework-assistance/parameters`. */
  export interface ParametersResponse {
    messages: {
      header: string;
      body: string;
      days: string;
      time: string;
      info: string;
      title_link: string;
      description_link: string;
      link: string;
    };
    settings: {
      exclusions: Exclusion[];
      opening_days: {
        monday: boolean;
        tuesday: boolean;
        wednesday: boolean;
        thursday: boolean;
        friday: boolean;
        saturday: boolean;
        sunday: boolean;
      };
      opening_time: {
        start: Time;
        end: Time;
      };
    };
  }

  /** An entry of `GET /homework-assistance/resources`. */
  export interface ResourceResponse {
    idRessource: string;
    nomRessource: string;
    urlVignette: string;
    urlAccesRessource: string;
    description: string;
  }

  /** Response of `GET /homework-assistance/services/all`: the id of each subject, by its label. */
  export type ServicesResponse = Record<string, number>;

  /** Body of `POST /homework-assistance/services/:id/callback`. */
  export interface CallbackBody {
    callback_date: string;
    callback_time: { hour: string; minute: number };
    destination: string;
    informations_complementaires: string;
    userdata: {
      classe: string;
      etablissement: string;
      matiere: string;
      nom: string;
      prenom: string;
      service: number;
    };
  }

  /** Response of `POST /homework-assistance/services/:id/callback` (expected: `{ status: 'OK' }` on success, not seen). */
  export interface CallbackResponse {
    status: string;
  }
}
