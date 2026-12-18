// input.js — mouse and keyboard, both first-class.
// One job: translate clicks and keys into game actions. Every control shown
// on screen works: cards, lanes, recall, end turn, help, mute, restart.

export function bindPointer(root, actions) {
  root.addEventListener('click', (event) => {
    const recall = event.target.closest('[data-recall]');
    if (recall) {
      const [lane, index] = recall.dataset.recall.split(':').map(Number);
      actions.recall(lane, index);
      event.stopPropagation();
      return;
    }
    const handCard = event.target.closest('[data-hand]');
    if (handCard) { actions.pickCard(Number(handCard.dataset.hand)); return; }
    if (event.target.closest('#start-btn')) { actions.start(); return; }
    if (event.target.closest('#rematch-btn')) { actions.rematch(); return; }
    if (event.target.closest('#end-turn')) { actions.endTurn(); return; }
    if (event.target.closest('#help-btn')) { actions.toggleHelp(true); return; }
    if (event.target.closest('#help-close')) { actions.toggleHelp(false); return; }
    if (event.target.closest('#mute-btn')) { actions.toggleMute(); return; }
    if (event.target.closest('#restart-btn')) { actions.rematch(); return; }
    const lane = event.target.closest('[data-lane]');
    if (lane) actions.playToLane(Number(lane.dataset.lane));
  });
}

export function bindKeyboard(actions) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '5') actions.pickCard(Number(key) - 1);
    else if (key === 'q') actions.playToLane(0);
    else if (key === 'w') actions.playToLane(1);
    else if (key === 'e') actions.playToLane(2);
    else if (key === ' ' || key === 'enter') { event.preventDefault(); actions.primary(); }
    else if (key === 'h') actions.toggleHelp();
    else if (key === 'm') actions.toggleMute();
    else if (key === 'r') actions.rematch();
    else if (key === 'escape') actions.deselect();
  });
}
