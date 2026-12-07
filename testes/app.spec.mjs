import { test, expect } from '@playwright/test';
import { abrir, anotar, esperarAnimacoes, segurar } from './ajuda.mjs';

const abertos = page => page.locator('#feed .card:not(.compact)');

test('anotar e tocar no card para expandir e recolher', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Ideia para a aula de cartografia', false);
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await expect(abertos(page)).toHaveCount(1);
  await page.locator('#feed .card:not(.compact) .chead').first().tap();
  await expect(abertos(page)).toHaveCount(0);
  expect(erros).toEqual([]);
});

test('despesa: detecção, pagar e carimbo', async ({ page }) => {
  const erros = await abrir(page);
  await page.fill('#msg', 'pagar 180 ao Seu Zé dia 25');
  await expect(page.locator('#suggest')).toContainText('Despesa');
  await page.click('[data-sug="ok"]');
  await esperarAnimacoes(page);
  await expect(page.locator('#feed .card.compact').first()).toContainText('Pagar Seu Zé');
  await page.locator('#feed .card.compact .qbtn').first().tap();
  await page.locator('#feed .card.compact').first().tap();
  await expect(page.locator('#feed .card:not(.compact)')).toContainText(/Pago|PAGO/);
  expect(erros).toEqual([]);
});

test('tocar numa informação abre o editor naquele campo', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'pagar luz 120 dia 28');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) [data-f="valor"]').tap();
  await expect(page.locator('.sheet')).toBeVisible();
  await expect(page.locator('.sheet [data-k="valor"]')).toBeFocused();
  expect(erros).toEqual([]);
});

test('segurar o card abre o menu e fixa', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'reunião de pais sexta 19h');
  await esperarAnimacoes(page);
  await segurar(page, page.locator('#feed .card.compact .cexp').first());
  await expect(page.locator('#ctxmenu')).toBeVisible();
  await page.locator('#ctxmenu [data-ctx="pin"]').tap();
  await expect(page.locator('#pinbar')).toBeVisible();
  expect(erros).toEqual([]);
});

test('cronograma escrito em linhas', async ({ page }) => {
  const erros = await abrir(page);
  await page.fill('#msg', 'Aula de campo sexta\n7h saída da escola\n9h30 chegada ao açude\n12h almoço\n15h retorno');
  await expect(page.locator('#suggest')).toContainText('Cronograma');
  await page.click('[data-sug="ok"]');
  await esperarAnimacoes(page);
  await expect(page.locator('#feed .card.compact').first()).toContainText('4 etapas');
  await page.locator('#feed .card.compact').first().tap();
  await expect(page.locator('#feed .crono .et')).toHaveCount(4);
  expect(erros).toEqual([]);
});

test('calendário: relógio, dia, semana e card que expande', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'reunião de pais hoje 20h');
  await page.locator('#tabCal').tap();
  await expect(page.locator('#calgrid')).toBeVisible();
  await expect(page.locator('#relogio')).toBeVisible();
  const hoje = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  await page.locator(`[data-cald="${hoje}"]`).tap();
  await expect(page.locator('.calrow')).toHaveCount(1);
  await page.locator('.calday .card.compact').first().tap();
  await expect(page.locator('.calday .card:not(.compact)')).toHaveCount(1);
  await page.locator('[data-calsem="0"]').tap();
  await expect(page.locator('.calrow')).toHaveCount(6);
  expect(erros).toEqual([]);
});

test('busca sem acento e filtro', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Visita ao açude amanhã 8h');
  await anotar(page, 'Comprar giz', false);
  await page.locator('#bSearch').tap();
  await page.fill('#q', 'acude');
  await expect(page.locator('#feed .card')).toHaveCount(1);
  await page.locator('#bFilter').tap();
  await expect(page.locator('.sheet')).toBeVisible();
  expect(erros).toEqual([]);
});

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64');
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 400]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF');

test('imagem em tela cheia com zoom', async ({ page }) => {
  const erros = await abrir(page);
  await page.setInputFiles('#fAttach', { name: 'foto.png', mimeType: 'image/png', buffer: PNG });
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed [data-view]').first().tap();
  await expect(page.locator('#vimg')).toBeVisible();
  await page.locator('[data-vz="1"]').tap();
  await expect(page.locator('.viewer.zoomed')).toHaveCount(1);
  await page.locator('[data-vclose]').tap();
  expect(erros).toEqual([]);
});

test('PDF abre dentro do app', async ({ page }) => {
  const erros = await abrir(page);
  await page.setInputFiles('#fAttach', { name: 'prova.pdf', mimeType: 'application/pdf', buffer: PDF });
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('[data-pdf]').tap();
  await expect(page.locator('#pdfpg')).toContainText('Página 1 de 1', { timeout: 15000 });
  expect(erros).toEqual([]);
});

test('abas cabem e alternam', async ({ page }) => {
  const erros = await abrir(page);
  for (const id of ['tabCal', 'tabResumo', 'tabNotas']) {
    await page.locator('#' + id).tap();
    await expect(page.locator('#' + id)).toHaveAttribute('aria-pressed', 'true');
  }
  const sobra = await page.evaluate(() => [...document.querySelectorAll('.navseg .tl')].some(t => t.offsetParent && t.scrollWidth > t.clientWidth + 1));
  expect(sobra).toBe(false);
  expect(erros).toEqual([]);
});

test('nota editada desce para o fim (ordem por modificação)', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Primeira nota', false);
  await anotar(page, 'Segunda nota', false);
  await esperarAnimacoes(page);
  const textos = () => page.locator('#feed .card .cttl').allInnerTexts();
  expect((await textos()).slice(-1)[0]).toContain('Segunda');
  await page.locator('#feed .card.compact', { hasText: 'Primeira' }).tap();
  await page.locator('#feed .card:not(.compact) [data-f]').first().tap();
  await page.locator('#rich').fill('Primeira nota revisada');
  await page.locator('.sheet [data-x]').tap();
  await expect(page.locator('#feed .card').last()).toContainText('revisada');
  expect(erros).toEqual([]);
});

test('lista: arrastar e setas mudam a ordem dos itens', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Feira:\n- arroz\n- feijão\n- café');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) [data-f="titulo"]').tap();
  const valores = () => page.locator('.sheet [data-lt]').evaluateAll(els => els.map(e => e.value));
  expect(await valores()).toEqual(['arroz', 'feijão', 'café']);
  await page.waitForTimeout(500);
  const h = page.locator('[data-lmv="0"]'); const b = await h.boundingBox();
  const step = (await page.locator('.erow').nth(1).boundingBox()).y - (await page.locator('.erow').nth(0).boundingBox()).y;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + step * 2, { steps: 8 }); await page.mouse.up();
  expect(await valores()).toEqual(['feijão', 'café', 'arroz']);
  await page.locator('[data-lmv="2"]').focus(); await page.keyboard.press('ArrowUp');
  expect(await valores()).toEqual(['feijão', 'arroz', 'café']);
  await page.locator('.sheet [data-x]').tap();
  await expect(page.locator('#feed .card:not(.compact) .litem, #feed .card:not(.compact) [data-act="tick"]').first()).toContainText('feijão');
  expect(erros).toEqual([]);
});

test('subtarefas: recuo ao escrever, marcar a principal e as subtarefas', async ({ page }) => {
  const erros = await abrir(page);
  await page.fill('#msg', 'Aula de campo:\n- reservar ônibus\n- autorização dos pais\n  - 1º ano A\n  - 1º ano B\n- roteiro');
  await page.click('[data-sug="ok"]');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  const card = page.locator('#feed .card:not(.compact)');
  await expect(card.locator('.litem.sub')).toHaveCount(2);
  await expect(card.locator('.chead')).toContainText('0 de 3');
  await card.locator('.litem.sub').nth(0).tap();
  await card.locator('.litem.sub').nth(1).tap();
  await expect(card.locator('.litem').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('.chead')).toContainText('1 de 3');
  await card.locator('.litem').nth(1).tap();
  await expect(card.locator('.litem.sub').nth(0)).toHaveAttribute('aria-pressed', 'false');
  expect(erros).toEqual([]);
});

test('subtarefas no editor: recuar e arrastar leva as subtarefas junto', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Feira:\n- arroz\n- feijão\n- café');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) [data-f="titulo"]').tap();
  await page.locator('[data-lt="1"]').focus();
  await page.locator('[data-lind="1"]').tap();
  await expect(page.locator('.erow.sub')).toHaveCount(1);
  await page.locator('[data-lmv="0"]').focus(); await page.keyboard.press('ArrowDown');
  const valores = await page.locator('.sheet [data-lt]').evaluateAll(els => els.map(e => e.value));
  expect(valores).toEqual(['café', 'arroz', 'feijão']);
  await expect(page.locator('.erow').nth(2)).toHaveClass(/sub/);
  expect(erros).toEqual([]);
});

test('editor salva sozinho, com desfazer e refazer', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'pagar luz 120 dia 28');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) [data-f="valor"]').tap();
  await expect(page.locator('[data-save]')).toHaveCount(0);
  await page.fill('.sheet [data-k="valor"]', '135,50');
  await expect(page.locator('#saveStat')).toHaveText('Salvo automaticamente', { timeout: 4000 });
  await expect(page.locator('#feed .card').first()).toContainText('135,50');
  await page.locator('[data-undo]').tap();
  await expect(page.locator('.sheet [data-k="valor"]')).toHaveValue('120,00');
  await expect(page.locator('#feed .card').first()).toContainText('120,00');
  await page.locator('[data-redo]').tap();
  await expect(page.locator('.sheet [data-k="valor"]')).toHaveValue('135,50');
  await page.locator('.sheet [data-x]').tap();
  await expect(page.locator('#feed .card').first()).toContainText('135,50');
  expect(erros).toEqual([]);
});

test('nota nova vazia não é criada ao fechar', async ({ page }) => {
  const erros = await abrir(page);
  await page.locator('#tabCal').tap();
  await page.locator('[data-calnovo]').tap();
  await expect(page.locator('.sheet')).toBeVisible();
  await page.locator('.sheet [data-x]').tap();
  await page.locator('#tabNotas').tap();
  await expect(page.locator('#feed .card')).toHaveCount(0);
  await page.locator('#tabCal').tap();
  await page.locator('[data-calnovo]').tap();
  await page.fill('.sheet [data-k="titulo"]', 'Conselho de classe');
  await page.locator('.sheet [data-x]').tap();
  await page.locator('#tabNotas').tap();
  await expect(page.locator('#feed .card')).toHaveCount(1);
  expect(erros).toEqual([]);
});

test('gravar: pausar, digitar junto e concluir', async ({ page }) => {
  const erros = await abrir(page);
  await page.locator('#bSend').tap();
  await expect(page.locator('#recbar')).toBeVisible();
  await page.locator('#recPause').tap();
  await expect(page.locator('#recEst')).toHaveText('Pausado');
  await page.locator('#recPause').tap();
  await expect(page.locator('#recEst')).toHaveText('Gravando…');
  await page.fill('#msg', 'Reunião com a coordenação');
  await expect(page.locator('#suggest')).toBeHidden();
  await page.locator('#bSend').tap();
  await expect(page.locator('#recbar')).toHaveCount(0);
  await expect(page.locator('#feed .card').last()).toContainText('Reunião com a coordenação');
  await expect(page.locator('#msg')).toHaveValue('');
  expect(erros).toEqual([]);
});

test('compromisso com término: detecção, card e calendário', async ({ page }) => {
  const erros = await abrir(page);
  await page.fill('#msg', 'reunião pedagógica sexta das 14h às 17h');
  await expect(page.locator('#suggest')).toContainText('14:00 às 17:00');
  await page.click('[data-sug="ok"]');
  await esperarAnimacoes(page);
  await expect(page.locator('#feed .card').last()).toContainText('14:00–17:00');
  await page.fill('#msg', 'congresso de geografia de 15 a 17/12');
  await expect(page.locator('#suggest')).toContainText('De ');
  await page.click('[data-sug="ok"]');
  await page.locator('#tabCal').tap();
  const ano = await page.evaluate(() => { const t = new Date(); const z = new Date(t.getFullYear(), 11, 17); return z < new Date(t.getFullYear(), t.getMonth(), t.getDate()) ? t.getFullYear() + 1 : t.getFullYear(); });
  if (await page.locator(`[data-cald="${ano}-12-16"]`).count() === 0) await page.locator('[data-calm="1"]').tap();
  await page.locator(`[data-cald="${ano}-12-16"]`).tap();
  await expect(page.locator('.calday')).toContainText('Congresso');
  expect(erros).toEqual([]);
});

test('editor: término antes do início não é salvo', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'reunião de pais sexta 19h');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) [data-f="titulo"]').tap();
  await page.fill('.sheet [data-k="fimHora"]', '18:00');
  await expect(page.locator('#saveStat')).toContainText('término está antes do início', { timeout: 4000 });
  await page.fill('.sheet [data-k="fimHora"]', '21:00');
  await expect(page.locator('#saveStat')).toHaveText('Salvo automaticamente', { timeout: 4000 });
  await page.locator('.sheet [data-x]').tap();
  await expect(page.locator('#feed .card').last()).toContainText('19:00–21:00');
  expect(erros).toEqual([]);
});

test('lista: criar subitem logo abaixo e Enter cria item abaixo', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Feira:\n- arroz\n- feijão\n- café');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) [data-f="titulo"]').tap();
  await page.waitForTimeout(400);
  await page.locator('[data-lt="0"]').focus();
  await page.locator('[data-lsub="0"]').tap();
  await expect(page.locator('[data-lt="1"]')).toBeFocused();
  await page.keyboard.type('integral');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-lt="2"]')).toBeFocused();
  await page.keyboard.type('parboilizado');
  const valores = await page.locator('.sheet [data-lt]').evaluateAll(els => els.map(e => e.value));
  expect(valores).toEqual(['arroz', 'integral', 'parboilizado', 'feijão', 'café']);
  await expect(page.locator('.erow.sub')).toHaveCount(2);
  expect(erros).toEqual([]);
});

test('lista: apagar item vazio volta para o de cima', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Feira:\n- arroz\n- feijão');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) [data-f="titulo"]').tap();
  await page.waitForTimeout(400);
  await page.locator('[data-lt="1"]').focus(); await page.keyboard.press('End'); await page.keyboard.press('Enter');
  await expect(page.locator('[data-lt="2"]')).toBeFocused();
  await page.keyboard.press('Backspace');
  await expect(page.locator('.sheet [data-lt]')).toHaveCount(2);
  await expect(page.locator('[data-lt="1"]')).toBeFocused();
  expect(erros).toEqual([]);
});

test('editor de listas: ações aparecem só no item em edição e voltar a ser tarefa funciona', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Feira:\n- arroz\n  - integral\n- café');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) [data-f="titulo"]').tap();
  await page.waitForTimeout(400);
  await expect(page.locator('.racts:visible')).toHaveCount(0);
  const larg = await page.locator('[data-lt="0"]').evaluate(e => e.getBoundingClientRect().width);
  expect(larg).toBeGreaterThan(200);
  await page.locator('[data-lt="1"]').focus();
  await expect(page.locator('.racts:visible')).toHaveCount(1);
  await page.locator('[data-lout="1"]').tap();
  await expect(page.locator('.erow.sub')).toHaveCount(0);
  expect(erros).toEqual([]);
});

test('concluídos antigos ficam ocultos e podem ser mostrados', async ({ page }) => {
  const erros = await abrir(page);
  await page.evaluate(() => { const velho = Date.now() - 40 * 864e5;
    window.__fake.remote('velho1', { tipo: 'despesa', dados: { descricao: 'Conta antiga', valor: 50, situacao: 'pago', pagoEm: '2026-10-01', vencimento: '2026-10-01' }, criado: velho, editado: velho, tags: [], hist: [] });
    window.__fake.remote('novo1', { tipo: 'texto', dados: { titulo: '', html: 'Nota recente' }, criado: Date.now(), editado: Date.now(), tags: [], hist: [] }); });
  await expect(page.locator('#feed .card')).toHaveCount(1);
  await expect(page.locator('[data-antigos="1"]')).toContainText('1 item concluído');
  await page.locator('[data-antigos="1"]').tap();
  await expect(page.locator('#feed .card')).toHaveCount(2);
  expect(erros).toEqual([]);
});

test('lembrar, duplicar lista e atrasar cronograma pelo menu', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'Feira:\n- arroz\n- feijão');
  await esperarAnimacoes(page);
  await page.locator('#feed .card.compact').first().tap();
  await page.locator('#feed .card:not(.compact) .litem').first().tap();
  await page.waitForTimeout(500);
  await segurar(page, page.locator('#feed .card:not(.compact) .chead').first());
  await page.locator('#ctxmenu [data-ctx="lemb"]').tap();
  await page.locator('.sheet [data-lemok]').nth(1).tap();
  await expect(page.locator('#feed .lemchip')).toBeVisible();
  await segurar(page, page.locator('#feed .card:not(.compact) .chead').first());
  await page.locator('#ctxmenu [data-ctx="dup"]').tap();
  await expect(page.locator('#feed .card')).toHaveCount(2);
  await expect(page.locator('#feed .card').last()).toContainText('0 de 2');
  const h = await page.evaluate(() => { const d = new Date(Date.now() + 2 * 3600e3); return String(d.getHours()).padStart(2, '0'); });
  await anotar(page, 'Passeio hoje\n' + h + 'h saída\n' + (Number(h) + 1) + 'h chegada');
  await esperarAnimacoes(page);
  await segurar(page, page.locator('#feed .card.compact', { hasText: 'Passeio' }).locator('.cexp'));
  await page.locator('#ctxmenu [data-ctx="atrasar"]').tap();
  await page.locator('[data-atrok="30"]').tap();
  await page.locator('#feed .card.compact', { hasText: 'Passeio' }).tap();
  await expect(page.locator('#feed .card:not(.compact) .crono')).toContainText(h + ':30');
  expect(erros).toEqual([]);
});

test('arquivo .json compartilhado é importado e atalhos abrem a tela certa', async ({ page }) => {
  const erros = await abrir(page);
  await page.evaluate(async () => { const j = JSON.stringify({ app: 'minhas-notas', itens: [{ id: 'imp1', tipo: 'texto', dados: { titulo: 'Importada', html: 'ok' }, criado: Date.now(), editado: Date.now(), tags: [], hist: [] }] });
    await window.__notasHooks.ingestShare({ texts: [], files: [new File([j], 'evento.json', { type: 'application/json' })] }); });
  await expect(page.locator('#feed .card')).toContainText('Importada');
  await page.evaluate(() => window.__notasHooks.atalho('calendario'));
  await expect(page.locator('#calgrid')).toBeVisible();
  expect(erros).toEqual([]);
});

test('link com ícone do site, local com Maps e contato com salvar', async ({ page }) => {
  const erros = await abrir(page);
  await anotar(page, 'https://www.ibge.gov.br/cidades-e-estados/pb/esperanca.html');
  await anotar(page, 'Seu Zé (83) 99999-1234');
  await page.locator('#bPlus').tap(); await page.locator('[data-new="local"], [data-tipo="local"]').first().tap();
  await page.fill('.sheet [data-k="nome"]', 'ECIT Monsenhor'); await page.fill('.sheet [data-k="endereco"]', 'Esperança, PB');
  await page.locator('.sheet [data-x]').tap();
  await esperarAnimacoes(page);
  const link = page.locator('#feed .card.compact', { hasText: 'ibge' });
  await expect(link).toContainText('IBGE · ibge.gov.br');
  await expect(link.locator('.icfav svg')).toHaveCount(1);
  await page.locator('#feed .card.compact', { hasText: 'ECIT Monsenhor' }).tap();
  await expect(page.locator('#feed .card:not(.compact) a', { hasText: 'Como chegar' })).toHaveAttribute('href', /maps\/dir\/\?api=1&destination=Esperan/);
  await page.locator('#feed .card.compact', { hasText: 'Seu Zé' }).tap();
  await page.locator('[data-salvcont]').tap();
  await expect(page.locator('#toastbar')).toContainText('Cartão de contato');
  expect(erros).toEqual([]);
});

test('boas-vindas no primeiro uso, só uma vez', async ({ page }) => {
  const erros = [];
  page.on('pageerror', e => erros.push(String(e)));
  await page.goto('/testes/index.html?bv');
  await expect(page.locator('#layer .bv')).toBeVisible();
  await expect(page.locator('#layer .bv h2')).toHaveText('Anote como numa conversa');
  for (let i = 0; i < 3; i++) await page.locator('#layer .bvnav .btn.dark').tap();
  await expect(page.locator('#layer .bv h2')).toHaveText('Antes de começar');
  await page.locator('#layer [data-bv="fim"]').tap();
  await expect(page.locator('#layer .bv')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#msg')).toBeVisible();
  await page.waitForTimeout(1200);
  await expect(page.locator('#layer .bv')).toHaveCount(0);
  expect(erros).toEqual([]);
});

test('detecção entende jeitos variados de escrever', async ({ page }) => {
  const erros = await abrir(page);
  const r = await page.evaluate(() => {
    const d = window.__notas.detectar; const o = {};
    const f = { tarde: 'reunião às 3 da tarde', meia: 'aula às 7 e meia', hs: 'reunião 14hs', mes: 'aniversário da Maria 20 de dezembro',
      daqui: 'daqui a 3 dias prova', luz: 'aluguel 800 dia 5', pix: 'pix de 30 pro João', lista: 'comprar: arroz, feijão, leite',
      kg: 'comprar 2 kg de arroz', prot: 'protocolo 12345678 do INSS', tel: 'João 83999991234', noite: 'culto às 7 da noite', meiodia: 'almoço ao meio-dia' };
    for (const k in f) o[k] = d(f[k]); return o;
  });
  expect(r.tarde.dados.hora).toBe('15:00'); expect(r.tarde.dados.titulo).toBe('Reunião');
  expect(r.meia.dados.hora).toBe('07:30');
  expect(r.hs.dados.hora).toBe('14:00');
  expect(r.mes.dados.data.slice(5)).toBe('12-20'); expect(r.mes.dados.titulo).toBe('Aniversário da Maria');
  expect(r.daqui.tipo).toBe('agenda');
  expect(r.luz.tipo).toBe('despesa'); expect(r.luz.dados.valor).toBe(800);
  expect(r.pix.dados.para).toBe('João');
  expect(r.lista.tipo).toBe('lista'); expect(r.lista.dados.itens.length).toBe(3);
  expect(r.kg).toBeNull(); expect(r.prot).toBeNull();
  expect(r.tel.tipo).toBe('contato');
  expect(r.noite.dados.hora).toBe('19:00'); expect(r.meiodia.dados.hora).toBe('12:00');
  expect(erros).toEqual([]);
});

test('enviar sugestão pelo menu', async ({ page }) => {
  const erros = await abrir(page);
  await page.evaluate(() => { window.__compartilhar = async t => { window.__sug = t; }; });
  await page.locator('#bMenu').tap();
  await page.locator('[data-sugestao]').tap();
  await page.fill('#f_sug', 'O calendário poderia começar na segunda');
  await page.locator('[data-sugok]').tap();
  expect(await page.evaluate(() => window.__sug)).toContain('começar na segunda');
  await expect(page.locator('#layer .sheet')).toHaveCount(0);
  expect(erros).toEqual([]);
});
