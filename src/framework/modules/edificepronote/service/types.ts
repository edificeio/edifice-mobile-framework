// Mirror of the DTOs of the edificepronote REST client (client/rest/src/dtos/integrated.dto.ts).
// TODO: import them from @edifice.io/edificepronote-client-rest-rn once that package is published.

export type IntegratedMode = 'demo' | 'cas';

export type IntegratedProfile = 'student' | 'parent';

export const INTEGRATED_CAPABILITIES = ['timetable', 'homework', 'grades', 'evaluations', 'notebook', 'news', 'menus'] as const;
export type IntegratedCapability = (typeof INTEGRATED_CAPABILITIES)[number];

export type IntegratedDifficulty = 'none' | 'easy' | 'medium' | 'hard';

export type IntegratedCourseKind = 'entry' | 'main' | 'side' | 'cheese' | 'dessert' | 'drink';

export type IntegratedMarkKind =
  | 'grade'
  | 'absent'
  | 'exempted'
  | 'not-graded'
  | 'unfit'
  | 'unreturned'
  | 'absent-zero'
  | 'unreturned-zero'
  | 'congratulations'
  | 'error';

export type IntegratedProfileQuery = {
  profile?: IntegratedProfile;
};

export type IntegratedQuery = IntegratedProfileQuery & {
  child?: number;
  week?: number;
  period?: string;
};

export type IntegratedStatus = {
  enabled: boolean;
  mode: IntegratedMode | null;
};

export type IntegratedChild = {
  index: number;
  name: string;
  className: string | null;
  establishment: string;
};

export type IntegratedAccount = {
  name: string;
  isParent: boolean;
  children: IntegratedChild[];
  capabilities: IntegratedCapability[];
};

export type IntegratedLesson = {
  id: string;
  start: string;
  end: string;
  subject: string | null;
  teachers: string[];
  rooms: string[];
  status: string | null;
  canceled: boolean;
  test: boolean;
  color: string | null;
};

export type IntegratedTimetable = {
  weekNumber: number;
  weekStart: string;
  lessons: IntegratedLesson[];
};

export type IntegratedAttachment = {
  name: string;
  url: string | null;
};

export type IntegratedHomework = {
  id: string;
  ids: string[];
  subject: string;
  description: string;
  dueDate: string;
  done: boolean;
  color: string | null;
  attachments: IntegratedAttachment[];
  difficulty: IntegratedDifficulty;
  length: number | null;
  themes: string[];
};

export type IntegratedHomeworkList = {
  weekNumber: number;
  weekStart: string;
  items: IntegratedHomework[];
};

export type IntegratedMark = {
  kind: IntegratedMarkKind;
  value: number | null;
};

export type IntegratedGrade = {
  id: string;
  subject: string;
  date: string;
  mark: IntegratedMark;
  outOf: number | null;
  classAverage: number | null;
  min: number | null;
  max: number | null;
  coefficient: number;
  isBonus: boolean;
  isOptional: boolean;
  comment: string;
};

export type IntegratedSubjectAverage = {
  subject: string;
  student: number | null;
  classAverage: number | null;
  outOf: number | null;
  color: string | null;
};

export type IntegratedPeriod = {
  id: string;
  name: string;
};

export type IntegratedGrades = {
  periods: IntegratedPeriod[];
  periodId: string | null;
  overall: number | null;
  classOverall: number | null;
  averages: IntegratedSubjectAverage[];
  grades: IntegratedGrade[];
};

export type IntegratedAbsence = {
  id: string;
  start: string;
  end: string;
  justified: boolean;
  reason: string | null;
  missedMinutes: number;
};

export type IntegratedDelay = {
  id: string;
  date: string;
  minutes: number;
  justified: boolean;
  reason: string | null;
};

export type IntegratedPunishment = {
  id: string;
  title: string;
  date: string;
  reasons: string[];
  giver: string;
};

export type IntegratedNotebook = {
  periods: IntegratedPeriod[];
  periodId: string | null;
  absences: IntegratedAbsence[];
  delays: IntegratedDelay[];
  punishments: IntegratedPunishment[];
};

export type IntegratedSkill = {
  id: string;
  level: string;
  abbreviation: string;
  domain: string;
  item: string | null;
  pillar: string;
};

export type IntegratedEvaluation = {
  id: string;
  name: string;
  subject: string;
  teacher: string;
  date: string;
  coefficient: number;
  description: string;
  skills: IntegratedSkill[];
};

export type IntegratedEvaluations = {
  periods: IntegratedPeriod[];
  periodId: string | null;
  evaluations: IntegratedEvaluation[];
};

export type IntegratedNewsItem = {
  id: string;
  kind: 'information' | 'survey';
  title: string | null;
  category: string;
  author: string;
  date: string;
  content: string;
  read: boolean;
  attachments: IntegratedAttachment[];
};

export type IntegratedNews = {
  items: IntegratedNewsItem[];
};

export type IntegratedFoodLabel = {
  name: string;
  color: string;
};

export type IntegratedFood = {
  name: string;
  labels: IntegratedFoodLabel[];
};

export type IntegratedCourse = {
  kind: IntegratedCourseKind;
  foods: IntegratedFood[];
};

export type IntegratedMeal = {
  courses: IntegratedCourse[];
};

export type IntegratedMenuDay = {
  date: string;
  lunch: IntegratedMeal | null;
  dinner: IntegratedMeal | null;
};

export type IntegratedMenus = {
  weekNumber: number;
  weekStart: string;
  days: IntegratedMenuDay[];
};
