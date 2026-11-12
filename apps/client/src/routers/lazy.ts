export const lazy = {
  home: async () => ({
    Component: (await import("@/pages/home/home-page")).default,
  }),
  feedback: async () => ({
    Component: (await import("@/pages/feedback/feedback-page")).default,
  }),
  notFound: async () => ({
    Component: (await import("@/pages/not-found/not-found-page")).default,
  }),
};
