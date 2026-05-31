export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  admin: {
    all: ['admin', 'users'] as const,
    users: (filters: string) => ['admin', 'users', filters] as const,
    gradeLogs: (filters: string) => ['admin', 'grade-logs', filters] as const,
    reports: ['admin', 'reports'] as const,
  },
  user: {
    submission: ['user', 'submission'] as const,
  },
  tutor: {
    users: (filter: string, search: string) => ['tutor', 'users', filter, search] as const,
  },
  directory: (search: string) => ['directory', search] as const,
  cleaning: {
    user: ['cleaning', 'user'] as const,
    admin: ['cleaning', 'admin'] as const,
    search: (q: string) => ['cleaning', 'search', q] as const,
  },
} as const;
