import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultWorkspace } from '../data/defaults';
import { createThemeFromPreset } from '../data/themes';
import {
  addShortcut,
  computeRubberBandOffset,
  computeSwipeTargetIndex,
  createPage,
  deletePage,
  deleteShortcut,
  migrateOrLoadState,
  normalizeUrl,
  parseSearchTarget,
  reorderPages,
  reorderShortcuts,
  searchWorkspaceItems,
  updatePage,
  updateSettings,
  updateShortcut,
} from './workspaceLogic';

test('normalizeUrl and parseSearchTarget handle URLs, queries, and AI search', () => {
  assert.equal(normalizeUrl('github.com'), 'https://github.com');
  assert.equal(normalizeUrl('http://example.com'), 'http://example.com');
  assert.equal(parseSearchTarget('github.com'), 'https://github.com');
  assert.equal(
    parseSearchTarget('modern workspace'),
    'https://www.google.com/search?q=modern%20workspace',
  );
  assert.equal(
    parseSearchTarget('latest web standards', true),
    'https://www.google.com/search?udm=50&q=latest%20web%20standards',
  );
  assert.equal(parseSearchTarget('   '), null);
});

test('createPage adds a named page with custom icon and independent theme and activates it', () => {
  const initial = createDefaultWorkspace();
  const next = createPage(initial, {
    id: 'page_games',
    name: 'الألعاب',
    icon: { kind: 'emoji', value: '🎮' },
    theme: createThemeFromPreset('desert-dusk'),
  });

  assert.equal(next.pages.length, 4);
  assert.equal(next.activePageId, 'page_games');
  assert.equal(next.pages[3].name, 'الألعاب');
  assert.equal(next.pages[3].icon.kind, 'emoji');
  assert.equal(next.pages[3].icon.value, '🎮');
  assert.equal(next.pages[3].theme.presetId, 'desert-dusk');
  assert.equal(next.pages[0].theme.presetId, 'espresso-warm');
});

test('updatePage updates only the targeted page name, icon, and theme', () => {
  const initial = createDefaultWorkspace();
  const updated = updatePage(initial, 'page_work', {
    name: 'مهام العمل',
    icon: { kind: 'lucide', value: 'code-2' },
    theme: createThemeFromPreset('cloud-daylight'),
  });

  const work = updated.pages.find((p) => p.id === 'page_work')!;
  const home = updated.pages.find((p) => p.id === 'page_home')!;
  assert.equal(work.name, 'مهام العمل');
  assert.equal(work.icon.value, 'code-2');
  assert.equal(work.theme.mode, 'light');
  assert.equal(home.theme.mode, 'dark');
  assert.equal(home.name, 'الرئيسية');
});

test('deletePage prevents deleting the last remaining page and updates activePageId safely', () => {
  const initial = createDefaultWorkspace();
  const afterOne = deletePage({ ...initial, activePageId: 'page_social' }, 'page_social');
  assert.equal(afterOne.pages.length, 2);
  assert.equal(afterOne.activePageId, 'page_work');

  const afterTwo = deletePage(afterOne, 'page_work');
  assert.equal(afterTwo.pages.length, 1);

  const afterAttemptLast = deletePage(afterTwo, 'page_home');
  assert.equal(afterAttemptLast.pages.length, 1);
});

test('reorderPages moves pages accurately without mutating source state', () => {
  const initial = createDefaultWorkspace();
  const reordered = reorderPages(initial, 0, 2);
  assert.deepEqual(
    reordered.pages.map((p) => p.id),
    ['page_work', 'page_social', 'page_home'],
  );
  assert.deepEqual(
    initial.pages.map((p) => p.id),
    ['page_home', 'page_work', 'page_social'],
  );
});

test('shortcut CRUD and cross-page move operate independently per page', () => {
  let state = createDefaultWorkspace();
  state = addShortcut(state, 'page_work', {
    id: 'sc_custom',
    title: 'Linear',
    url: 'linear.app',
    customIcon: '',
    bgColor: '#223344',
  });

  const workCount = state.pages.find((p) => p.id === 'page_work')!.shortcuts.length;
  assert.equal(workCount, 7);

  state = updateShortcut(
    state,
    'page_work',
    'sc_custom',
    { title: 'Linear App' },
    'page_social',
  );
  assert.equal(state.pages.find((p) => p.id === 'page_work')!.shortcuts.length, 6);
  const moved = state.pages
    .find((p) => p.id === 'page_social')!
    .shortcuts.find((s) => s.id === 'sc_custom');
  assert.equal(moved?.title, 'Linear App');
  assert.equal(moved?.url, 'https://linear.app');

  state = reorderShortcuts(state, 'page_social', 6, 0);
  assert.equal(state.pages.find((p) => p.id === 'page_social')!.shortcuts[0].id, 'sc_custom');

  state = deleteShortcut(state, 'page_social', 'sc_custom');
  assert.equal(state.pages.find((p) => p.id === 'page_social')!.shortcuts.length, 6);
});

test('computeSwipeTargetIndex and rubber-band damping handle edges and fast flicks', () => {
  assert.equal(
    computeSwipeTargetIndex({
      currentIndex: 0,
      pageCount: 3,
      deltaX: -180,
      velocityX: -0.2,
      containerWidth: 1000,
    }),
    1,
  );
  assert.equal(
    computeSwipeTargetIndex({
      currentIndex: 1,
      pageCount: 3,
      deltaX: 35,
      velocityX: 0.65,
      containerWidth: 1000,
    }),
    0,
  );
  assert.equal(
    computeSwipeTargetIndex({
      currentIndex: 0,
      pageCount: 3,
      deltaX: 250,
      velocityX: 1.0,
      containerWidth: 1000,
    }),
    0,
  );
  assert.equal(
    computeSwipeTargetIndex({
      currentIndex: 2,
      pageCount: 3,
      deltaX: -250,
      velocityX: -1.0,
      containerWidth: 1000,
    }),
    2,
  );
  assert.equal(computeRubberBandOffset(100, 0, 3), 24);
  assert.equal(computeRubberBandOffset(-100, 2, 3), -24);
  assert.equal(computeRubberBandOffset(-100, 0, 3), -100);
  // RTL swipe: dragging right (positive deltaX) advances to next page
  assert.equal(
    computeSwipeTargetIndex({
      currentIndex: 0,
      pageCount: 3,
      deltaX: 180,
      velocityX: 0.2,
      containerWidth: 1000,
      isRtl: true,
    }),
    1,
  );
  assert.equal(computeRubberBandOffset(-100, 0, 3, true), -24);
  assert.equal(computeRubberBandOffset(100, 2, 3, true), 24);
});

test('migrateOrLoadState migrates legacy OS New Tab shortcuts and background cleanly', () => {
  const legacyShortcuts = JSON.stringify([
    { id: 'old_1', title: 'Legacy Site', url: 'https://example.org', customIcon: '', bgColor: '#112233' },
  ]);
  const migrated = migrateOrLoadState(null, legacyShortcuts, 'https://example.org/bg.jpg');
  assert.equal(migrated.pages[0].shortcuts.length, 1);
  assert.equal(migrated.pages[0].shortcuts[0].title, 'Legacy Site');
  assert.equal(migrated.pages[0].theme.customBgImage, 'https://example.org/bg.jpg');
  assert.equal(migrated.pages.length, 3);
  assert.equal(migrated.settings.openLinksInNewTab, false);
  assert.equal(migrated.settings.language, 'ar');
});

test('updateSettings changes link mode and language independently', () => {
  const initial = createDefaultWorkspace();
  const next = updateSettings(initial, { language: 'en', openLinksInNewTab: true, clock24Hour: true });
  assert.equal(next.settings.language, 'en');
  assert.equal(next.settings.openLinksInNewTab, true);
  assert.equal(next.settings.clock24Hour, true);
  assert.equal(next.settings.showQuickLinks, true);
  assert.equal(initial.settings.openLinksInNewTab, false);
});

test('searchWorkspaceItems filters across all pages and shortcuts', () => {
  const state = createDefaultWorkspace();
  const res = searchWorkspaceItems(state.pages, 'github');
  assert.equal(res.shortcuts.length, 1);
  assert.equal(res.shortcuts[0].shortcut.title, 'GitHub');
  assert.equal(res.shortcuts[0].page.id, 'page_work');
});
