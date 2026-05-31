export const GRADE_SCALE: Record<string, number> = {
  A: 4.0,
  'A-': 3.7,
  'B+': 3.4,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.4,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.4,
  D: 1.0,
  'D-': 0.7,
  E: 0.0,
  F: 0.0,
};

export const GRADE_OPTIONS = Object.keys(GRADE_SCALE) as (keyof typeof GRADE_SCALE)[];

export function getGradePoints(grade: string | null | undefined): number | null {
  if (!grade || grade === 'W') return null;
  return GRADE_SCALE[grade] ?? null;
}
