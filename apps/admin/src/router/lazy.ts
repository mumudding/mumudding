export const lazy = {
  register: async () => ({
    Component: (await import("@/pages/register/register-page")).default,
  }),

  notFound: async () => ({
    Component: (await import("@/pages/no-found/not-found-page")).default,
  }),
};
