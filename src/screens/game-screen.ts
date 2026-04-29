import type { RuntimeState } from '../types/state';
import { div, el, btn, clearEl } from '../utils/dom';
import { undoLast } from '../engine/story-engine';
import { saveSlot } from '../engine/save-manager';
import { renderNarrativeTab } from '../tabs/narrative-tab';
import { renderBriefingTab } from '../tabs/briefing-tab';
import { renderMomentsTab } from '../tabs/moments-tab';
import { showConfirmDialog } from '../components/dialog';

type TabName = 'narrative' | 'briefing' | 'moments';

export function mountGameScreen(
  appEl: HTMLElement,
  initialState: RuntimeState,
  onMainMenu: () => void,
): void {
  clearEl(appEl);

  let state = initialState;
  let activeTab: TabName = 'narrative';
  const isIntroMode = () => !state.briefingVisible && state.slot.history.length <= 2;

  // ── Apply team class ───────────────────────────────────────────────────────
  appEl.className = `team-${state.character.team}`;

  // ── Root layout wrapper ────────────────────────────────────────────────────
  const layout = div('game-layout');
  appEl.appendChild(layout);

  // ── Tab bar (hidden during intro) ──────────────────────────────────────────
  const tabBar = div('tab-bar');

  const tabBtns: Partial<Record<TabName, HTMLButtonElement>> = {};
  const tabDefs: { name: TabName; label: string }[] = [
    { name: 'narrative', label: 'Narrative' },
    { name: 'briefing', label: 'Briefing' },
    { name: 'moments', label: 'Moments' },
  ];

  for (const { name, label } of tabDefs) {
    const b = btn('tab-btn', label, () => switchTab(name));
    b.id = `tab-btn-${name}`;
    tabBtns[name] = b;
    tabBar.appendChild(b);
  }

  const actions = div('tab-bar__actions');

  const undoBtn = btn('btn btn--sm btn--ghost', '↩ Undo', () => {
    if (state.slot.history.length === 0) return;
    state = undoLast(state);
    saveSlot(state.slotIndex, state.slot);
    refreshAll();
  });

  const menuBtn = btn('btn btn--sm btn--ghost', '⬡ Menu', () => {
    showConfirmDialog({
      title: 'Return to Main Menu?',
      body: 'Your progress is saved after every choice. You can continue from the main menu.',
      confirmLabel: 'Main Menu',
      confirmClass: 'btn--primary',
      onConfirm: onMainMenu,
    });
  });

  actions.append(undoBtn, menuBtn);
  tabBar.appendChild(actions);

  // ── Content area ───────────────────────────────────────────────────────────
  const content = div('game-layout__content screen');

  layout.append(tabBar, content);

  // ── Tab switching ──────────────────────────────────────────────────────────
  function switchTab(name: TabName): void {
    activeTab = name;
    for (const [n, b] of Object.entries(tabBtns) as [TabName, HTMLButtonElement][]) {
      b?.classList.toggle('tab-btn--active', n === name);
    }
    renderCurrentTab();
  }

  function renderCurrentTab(): void {
    clearEl(content);
    if (activeTab === 'narrative') {
      renderNarrativeTab(content, state, onStateChange);
    } else if (activeTab === 'briefing') {
      renderBriefingTab(content, state);
    } else if (activeTab === 'moments') {
      renderMomentsTab(content, state, onMomentVisited);
    }
  }

  // ── State change handlers ──────────────────────────────────────────────────
  function onStateChange(newState: RuntimeState): void {
    state = newState;
    refreshAll();

    // After a continueAfter choice, if briefing just became visible, switch to briefing tab
    if (state.briefingVisible && activeTab === 'narrative') {
      switchTab('briefing');
    }
  }

  function onMomentVisited(newState: RuntimeState): void {
    state = newState;
    // Switch to narrative tab to show the moment's story node
    switchTab('narrative');
  }

  // ── Full refresh ───────────────────────────────────────────────────────────
  function refreshAll(): void {
    updateTabBarVisibility();
    renderCurrentTab();
  }

  function updateTabBarVisibility(): void {
    const showTabs = !isIntroMode();
    tabBar.style.display = showTabs ? '' : 'none';

    if (state.briefingVisible) {
      tabBtns.briefing?.style.setProperty('display', '');
      tabBtns.moments?.style.setProperty('display', '');
    } else {
      tabBtns.briefing?.style.setProperty('display', 'none');
      tabBtns.moments?.style.setProperty('display', 'none');
      // Fall back to narrative if current tab was hidden
      if (activeTab !== 'narrative') activeTab = 'narrative';
    }

    for (const [n, b] of Object.entries(tabBtns) as [TabName, HTMLButtonElement][]) {
      b?.classList.toggle('tab-btn--active', n === activeTab);
    }
  }

  // ── Initial render ─────────────────────────────────────────────────────────
  layout.classList.add('game-layout');
  tabBar.classList.add('game-layout__sidebar');
  refreshAll();
  switchTab('narrative');
}
