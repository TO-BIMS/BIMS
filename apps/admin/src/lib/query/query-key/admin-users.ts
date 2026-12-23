export const adminUserKeys = {
  all: ['admin-users'] as const,
  me: () => [...adminUserKeys.all, 'me'] as const,
  options: () => [...adminUserKeys.all, 'options'] as const,
};
