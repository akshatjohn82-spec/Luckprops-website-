import { getFavoriteIds, toggleFavoriteId as dbToggleFavoriteId } from '../data/db';

export const isPropertyFavorite = (id: string): boolean => {
  const ids = getFavoriteIds();
  return ids.includes(id);
};

export const toggleFavoriteId = (id: string): boolean => {
  return dbToggleFavoriteId(id);
};
