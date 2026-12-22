import { expect, test } from '@playwright/test';

test.describe('SinapsLab E2E — Tüm 6 Oyun & Slot Değiştirme', () => {
  test('günlük antrenmanda oyun değiştirir ve 6 oyunun tamamını oynayıp kaydeder', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('dashboard-view')).toBeVisible();

    // Kullanıcı şikâyeti çözümü: İstenmeyen oyunu değiştir
    const beforeText = await page.getByTestId('workout-slot-0').textContent();
    await page.getByTestId('workout-swap-0').click();
    const afterText = await page.getByTestId('workout-slot-0').textContent();
    expect(afterText).not.toBe(beforeText);

    // 1. Speed
    await page.getByTestId('play-speed').click();
    await page.getByTestId('speed-opt-correct').first().click();
    await page.waitForTimeout(300);
    await page.getByTestId('finish-game-btn').click();
    await expect(page.getByTestId('result-view')).toBeVisible();
    expect(Number(await page.getByTestId('result-score').textContent())).toBeGreaterThan(0);
    await page.getByTestId('back-dashboard-btn').click();

    // 2. Attention (Stroop)
    await page.getByTestId('play-attention').click();
    await page.getByTestId('attn-opt-correct').first().click();
    await page.waitForTimeout(300);
    await page.getByTestId('finish-game-btn').click();
    await page.getByTestId('back-dashboard-btn').click();

    // 3. Flexibility
    await page.getByTestId('play-flexibility').click();
    await page.getByTestId('flex-yes').click();
    await page.waitForTimeout(300);
    await page.getByTestId('finish-game-btn').click();
    await page.getByTestId('back-dashboard-btn').click();

    // 4. Logic
    await page.getByTestId('play-logic').click();
    await page.getByTestId('logic-opt-correct').first().click();
    await page.waitForTimeout(300);
    await page.getByTestId('finish-game-btn').click();
    await page.getByTestId('back-dashboard-btn').click();

    // 5. Spatial
    await page.getByTestId('play-spatial').click();
    await page.getByTestId('spatial-L').click();
    await page.waitForTimeout(300);
    await page.getByTestId('finish-game-btn').click();
    await page.getByTestId('back-dashboard-btn').click();

    // 6. Memory
    await page.getByTestId('play-memory').click();
    await page.waitForTimeout(1250);
    const targets = page.locator('[data-target="true"]');
    const count = await targets.count();
    for (let i = 0; i < count; i++) {
      await targets.nth(i).click();
    }
    await page.waitForTimeout(300);
    await page.getByTestId('finish-game-btn').click();
    await page.getByTestId('back-dashboard-btn').click();

    // Kalıcılık kontrolü
    await page.reload();
    await expect(page.getByText('Tur: 6')).toBeVisible();
  });
});
