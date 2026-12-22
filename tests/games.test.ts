import { describe, expect, it } from 'vitest';
import {
  GAMES_CATALOG,
  generateAttentionRound,
  generateFlexibilityRound,
  generateLogicRound,
  generateMemoryRound,
  generateSpatialRound,
  generateSpeedRound,
  nextAdaptiveLevel,
  scoreForCorrect,
} from '../src/engine/games';
import {
  computeSinapsScore,
  createDefaultProfile,
  swapWorkoutSlot,
} from '../src/engine/profileStorage';

describe('SinapsLab — 6 Bilişsel Oyun Motoru', () => {
  it('6 farklı oyun kataloğunun tamamı açık ve benzersizdir', () => {
    expect(GAMES_CATALOG).toHaveLength(6);
    expect(new Set(GAMES_CATALOG.map((g) => g.id)).size).toBe(6);
  });

  it('Speed: 4 seçenek üretir ve doğru cevabı içerir', () => {
    for (let lvl = 1; lvl <= 5; lvl++) {
      const r = generateSpeedRound(lvl);
      expect(r.options).toHaveLength(4);
      expect(r.options).toContain(r.answer);
    }
  });

  it('Attention (Stroop): kelime ile mürekkep rengi her zaman farklıdır', () => {
    for (let i = 0; i < 20; i++) {
      const r = generateAttentionRound(1);
      expect(r.wordLabel.toLocaleLowerCase('tr-TR')).not.toBe(
        r.inkColorName.toLocaleLowerCase('tr-TR')
      );
      expect(r.options).toHaveLength(4);
    }
  });

  it('Flexibility: aktif kurala göre beklenen boolean doğru hesaplanır', () => {
    for (let i = 0; i < 20; i++) {
      const r = generateFlexibilityRound(2);
      if (r.rule === 'even') {
        expect(r.expected).toBe(r.number % 2 === 0);
      } else {
        expect(r.expected).toBe(r.colorName === 'Turuncu' || r.colorName === 'Kırmızı');
      }
    }
  });

  it('Logic: dizi 4 elemanlıdır ve seçeneklerde doğru yanıt yer alır', () => {
    for (let lvl = 1; lvl <= 5; lvl++) {
      const r = generateLogicRound(lvl);
      expect(r.sequence).toHaveLength(4);
      expect(r.options).toHaveLength(4);
      expect(r.options).toContain(r.answer);
    }
  });

  it('Spatial (Flanker): 5 ok üretir ve center indeksi 2 ile eşleşir', () => {
    const r = generateSpatialRound(1);
    expect(r.arrows).toHaveLength(5);
    expect(r.arrows[2]).toBe(r.center);
  });

  it('Memory: seviyeye göre 3x3 veya 4x4 ızgara üretir', () => {
    const easy = generateMemoryRound(1);
    expect(easy.gridSize).toBe(3);
    expect(easy.targets.length).toBeGreaterThanOrEqual(3);

    const hard = generateMemoryRound(4);
    expect(hard.gridSize).toBe(4);
    expect(hard.targets.length).toBeGreaterThanOrEqual(5);
  });

  it('uyarlanabilir zorluk 1–5 aralığında doğru yükselir ve düşer', () => {
    expect(nextAdaptiveLevel(1, 90)).toBe(2);
    expect(nextAdaptiveLevel(5, 100)).toBe(5);
    expect(nextAdaptiveLevel(3, 30)).toBe(2);
    expect(nextAdaptiveLevel(1, 10)).toBe(1);
    expect(nextAdaptiveLevel(2, 60)).toBe(2);
  });

  it('seri bonusu ve seviye skoru artırır', () => {
    expect(scoreForCorrect(2, 3)).toBeGreaterThan(scoreForCorrect(1, 0));
  });

  it('Günün 3lü Antrenmanında slot değişimi tekrarlı oyun üretmez', () => {
    const start = createDefaultProfile().dailyWorkout;
    const swapped = swapWorkoutSlot(start, 0);
    expect(swapped[0]).not.toBe(start[0]);
    expect(new Set(swapped).size).toBe(3);
  });

  it('Sinaps skoru 0–1000 bandında hesaplanır', () => {
    const profile = createDefaultProfile();
    const s = computeSinapsScore(profile);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(1000);
  });
});
