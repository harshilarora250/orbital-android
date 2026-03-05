import AsyncStorage from '@react-native-async-storage/async-storage';
import { FavoriteItem } from '../models';

export const StorageService = {
  async getLaunchAlerts(): Promise<boolean> {
    const v = await AsyncStorage.getItem('launchAlerts');
    return v === null ? true : v === 'true';
  },
  async setLaunchAlerts(val: boolean) {
    await AsyncStorage.setItem('launchAlerts', String(val));
  },
  async getOnboardingDone(): Promise<boolean> {
    return (await AsyncStorage.getItem('onboardingDone')) === 'true';
  },
  async setOnboardingDone() {
    await AsyncStorage.setItem('onboardingDone', 'true');
  },
  async getFavorites(): Promise<FavoriteItem[]> {
    const raw = await AsyncStorage.getItem('favorites');
    if (!raw) return [];
    const items = JSON.parse(raw);
    return items.map((i: any) => ({ ...i, savedAt: new Date(i.savedAt) }));
  },
  async addFavorite(item: FavoriteItem) {
    const favs = await this.getFavorites();
    if (!favs.find(f => f.refId === item.refId)) {
      await AsyncStorage.setItem('favorites', JSON.stringify([...favs, item]));
    }
  },
  async removeFavorite(refId: string) {
    const favs = await this.getFavorites();
    await AsyncStorage.setItem('favorites', JSON.stringify(favs.filter(f => f.refId !== refId)));
  },
};
