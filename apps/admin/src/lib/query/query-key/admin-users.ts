export const adminUserKeys = {
  all: ['admin-users'] as const,
  list: () => [...adminUserKeys.all, 'list'] as const,
  me: () => [...adminUserKeys.all, 'me'] as const,
  options: () => [...adminUserKeys.all, 'options'] as const,
};
