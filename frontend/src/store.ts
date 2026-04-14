import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'glimmer_user';

export interface GlimmerUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  plan: string;
  tries_remaining: number;
  billing_date: string;
  country: string;
}

export async function getUser(): Promise<GlimmerUser | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  return JSON.parse(raw);
}

export async function saveUser(user: GlimmerUser): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export async function clearUser(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
