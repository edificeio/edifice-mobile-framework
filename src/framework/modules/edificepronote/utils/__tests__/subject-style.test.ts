import { SUBJECT_PALETTE, subjectColor, subjectEmoji, subjectTint } from '~/framework/modules/edificepronote/utils/subject-style';

describe('subjectEmoji', () => {
  it('ignores case and accents', () => {
    expect(subjectEmoji('Mathématiques')).toBe('🧮');
    expect(subjectEmoji('FRANÇAIS')).toBe('📚');
  });

  it('keeps physical education out of physics', () => {
    expect(subjectEmoji('Éducation physique et sportive')).toBe('🏀');
    expect(subjectEmoji('PHYSIQUE-CHIMIE')).toBe('🧪');
  });

  it('falls back on a book for an unknown or missing subject', () => {
    expect(subjectEmoji('Atelier cirque')).toBe('📘');
    expect(subjectEmoji(null)).toBe('📘');
  });
});

describe('subjectColor', () => {
  it('gives the same palette color whatever the spelling', () => {
    const color = subjectColor('Français');
    expect(SUBJECT_PALETTE).toContain(color);
    expect(subjectColor('  FRANCAIS ')).toBe(color);
  });

  it('tints the same color with a low opacity', () => {
    expect(subjectTint('Français')).toBe(`${subjectColor('Français')}1F`);
  });
});
