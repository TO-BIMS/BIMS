export const adminUserKeys = {
  all: ['admin-users'] as const,
  options: () => [...adminUserKeys.all, 'options'] as const,
};
