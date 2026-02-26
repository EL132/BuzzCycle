import AsyncStorage from '@react-native-async-storage/async-storage';

import { Workout } from '@/types/workout';

const STORAGE_KEY = 'velox.workouts.v1';

export async function getWorkouts(): Promise<Workout[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as Workout[];
    return parsed.sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function saveWorkout(workout: Workout): Promise<void> {
  const existing = await getWorkouts();
  const next = [workout, ...existing].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
