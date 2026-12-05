import { test, expect } from '@playwright/test';
import { abrir, anotar, esperarAnimacoes } from './ajuda.mjs';

test('computador: clique expande, botão direito abre o menu, calendário com lista ao lado', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'reunião de pais sexta 19h');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().click();
  await expect(page.locator('#feed .card:not(.compact)')).toHaveCount(1);
  await page.locator('#feed .card:not(.compact)').first().click({ button: 'right' });
  await expect(page.locator('#ctxmenu')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('#side [data-sview="cal"]').click();
  await expect(page.locator('.calrow')).toHaveCount(6);
  expect(erros).toEqual([]);
});

test('computador: calendário em janela flutuante, com expandir, recolher e fechar', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'reunião de pais hoje 23h');
  await page.locator('#side [data-sview="cal"]').click();
  await page.locator('[data-pip]').click();
  const pip = () => page.evaluate(() => { const w = documentPictureInPicture.window; return w ? w.document.getElementById('pipview').innerText : null; });
  await expect.poll(pip).toContain('Reunião de pais');
  expect(await pip()).toMatch(/Dezembro|Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro/);
  await page.evaluate(() => documentPictureInPicture.window.document.querySelector('[data-pmodo]').click());
  await expect.poll(async () => page.evaluate(() => !!documentPictureInPicture.window.document.querySelector('.pipgrid'))).toBe(false);
  await page.evaluate(() => documentPictureInPicture.window.document.querySelector('[data-pmodo]').click());
  await expect.poll(async () => page.evaluate(() => !!documentPictureInPicture.window.document.querySelector('.pipgrid'))).toBe(true);
  await page.evaluate(() => documentPictureInPicture.window.document.querySelector('[data-pm="1"]').click());
  await page.evaluate(() => documentPictureInPicture.window.document.querySelector('[data-pclose]').click());
  await expect.poll(async () => page.evaluate(() => !!documentPictureInPicture.window)).toBe(false);
  expect(erros).toEqual([]);
});
