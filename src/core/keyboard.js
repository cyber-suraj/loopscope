// Keep global shortcuts out of controls and browser/OS key combinations.
export function handleKeyboardShortcut(event, { togglePanel, getPlayer }) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  const target = event.target;
  if (target?.isContentEditable || target?.closest?.("input, select, textarea")) return;

  if (event.key === "h" || event.key === "H") {
    togglePanel();
  } else if (event.key === " ") {
    if (target?.closest?.("button, a, summary, [role=button]")) return;
    const player = getPlayer();
    if (player) {
      event.preventDefault();
      player.toggle();
    }
  }
}
