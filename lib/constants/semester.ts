// Default semester configuration
// The site will always use this semester unless changed directly in the database
export const DEFAULT_SEMESTER_NAME = '2026';
export const DEFAULT_SEMESTER_ID = 'default-2026-semester';

// Helper function to get the default semester ID
export function getDefaultSemesterId(): string {
  return DEFAULT_SEMESTER_ID;
}

// Helper function to get the default semester name
export function getDefaultSemesterName(): string {
  return DEFAULT_SEMESTER_NAME;
}
