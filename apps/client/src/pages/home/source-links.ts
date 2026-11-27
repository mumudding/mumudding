export const SOURCE_LINKS: Partial<Record<string, string>> = {};

export function getSourceUrl(restaurant: {
  id: string;
  sourceUrl?: string;
}): string | undefined {
  return restaurant.sourceUrl ?? SOURCE_LINKS[restaurant.id];
}
