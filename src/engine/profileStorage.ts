import { GAMES_CATALOG, GameId } from './games';

export interface UserProfile {
  bestScores: Record<GameId, number>;
  levels: Record<GameId, number>;
  mastery: Record<GameId, number>; // 0..100
  dailyWorkout: [GameId, GameId, GameId];
  sessionsCompleted: number;
}

const STORAGE_KEY = 'sinapslab_v1_profile';

export function createDefaultProfile(): UserProfile {
  return {
    bestScores: {
      memory: 0,
      attention: 0,
      speed: 0,
      flexibility: 0,
      logic: 0,
      spatial: 0,
    },
    levels: {
      memory: 1,
      attention: 1,
      speed: 1,
      flexibility: 1,
      logic: 1,
      spatial: 1,
    },
    mastery: {
      memory: 20,
      attention: 20,
      speed: 20,
      flexibility: 20,
      logic: 20,
      spatial: 20,
    },
    dailyWorkout: ['memory', 'attention', 'speed'],
    sessionsCompleted: 0,
  };
}

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    const def = createDefaultProfile();
    return {
      bestScores: { ...def.bestScores, ...parsed.bestScores },
      levels: { ...def.levels, ...parsed.levels },
      mastery: { ...def.mastery, ...parsed.mastery },
      dailyWorkout:
        Array.isArray(parsed.dailyWorkout) && parsed.dailyWorkout.length === 3
          ? (parsed.dailyWorkout as [GameId, GameId, GameId])
          : def.dailyWorkout,
      sessionsCompleted:
        typeof parsed.sessionsCompleted === 'number' ? parsed.sessionsCompleted : 0,
    };
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function computeSinapsScore(profile: UserProfile): number {
  const vals = Object.values(profile.mastery);
  const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
  return Math.round(avg * 10); // 0..1000
}

export function swapWorkoutSlot(
  current: [GameId, GameId, GameId],
  slotIndex: 0 | 1 | 2
): [GameId, GameId, GameId] {
  const allIds = GAMES_CATALOG.map((g) => g.id);
  const others = new Set(current.filter((_, idx) => idx !== slotIndex));
  const candidates = allIds.filter((id) => !others.has(id));
  const curIdx = candidates.indexOf(current[slotIndex]);
  const nextId = candidates[(curIdx + 1) % candidates.length];
  const updated: [GameId, GameId, GameId] = [...current];
  updated[slotIndex] = nextId;
  return updated;
}
