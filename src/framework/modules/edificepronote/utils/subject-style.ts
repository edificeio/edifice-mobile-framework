export const SUBJECT_PALETTE = [
  '#E5484D',
  '#F76B15',
  '#FFB224',
  '#9BB000',
  '#46A758',
  '#12A594',
  '#00A2C7',
  '#0090FF',
  '#3E63DD',
  '#6E56CF',
  '#8E4EC6',
  '#AB4ABA',
  '#D6409F',
  '#E93D82',
  '#AD7F58',
  '#978365',
] as const;

// First match wins: "éducation physique" must not fall into physique-chimie.
const SUBJECT_EMOJIS: readonly [RegExp, string][] = [
  [/math/, '🧮'],
  [/francais|lettres|litterature/, '📚'],
  [/anglais/, '🇬🇧'],
  [/espagnol/, '🇪🇸'],
  [/allemand/, '🇩🇪'],
  [/italien/, '🇮🇹'],
  [/chinois/, '🇨🇳'],
  [/portugais/, '🇵🇹'],
  [/latin|grec|langues? anciennes?/, '🏛️'],
  [/histoire|geo/, '🌍'],
  [/moral|civique|\bemc\b/, '⚖️'],
  [/ed\.?\s?physique|education physique|\beps\b|sport/, '🏀'],
  [/physique|chimie/, '🧪'],
  [/svt|vie.*terre|biolog/, '🌱'],
  [/musique|musicale/, '🎵'],
  [/\barts?\b|plastique|dessin/, '🎨'],
  [/numeriq|informatique|\bnsi\b|\bsnt\b/, '💻'],
  [/techno/, '⚙️'],
  [/philo/, '🧠'],
  [/econo/, '📈'],
  [/theatre/, '🎭'],
  [/vie de classe|vie scolaire/, '🏫'],
  [/accompagn|soutien|aide/, '🤝'],
  [/orientation/, '🧭'],
  [/scien/, '🔬'],
];

const FALLBACK_EMOJI = '📘';
// Hex alpha of the tinted background behind a subject (12 %).
const TINT_ALPHA = '1F';

const normalize = (name: string | null) =>
  (name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const HASH_MODULO = 2 ** 32;

const hash = (text: string) => [...text].reduce((value, char) => (value * 31 + char.charCodeAt(0)) % HASH_MODULO, 7);

export const subjectColor = (name: string | null) => SUBJECT_PALETTE[hash(normalize(name)) % SUBJECT_PALETTE.length];

export const subjectTint = (name: string | null) => `${subjectColor(name)}${TINT_ALPHA}`;

export const subjectEmoji = (name: string | null) => {
  const subject = normalize(name);
  return SUBJECT_EMOJIS.find(([pattern]) => pattern.test(subject))?.[1] ?? FALLBACK_EMOJI;
};
