import test from "node:test";
import assert from "node:assert/strict";
import { handleKeyboardShortcut } from "../src/core/keyboard.js";

function press(key, { control = "", hasPlayer = true, ...options } = {}) {
  const calls = { panel: 0, player: 0, prevented: 0 };
  const event = {
    key,
    target: { closest: (selectors) => selectors.split(",").map(s => s.trim()).includes(control) ? {} : null },
    preventDefault: () => calls.prevented++,
    ...options,
  };
  handleKeyboardShortcut(event, {
    togglePanel: () => calls.panel++,
    getPlayer: () => hasPlayer ? { toggle: () => calls.player++ } : null,
  });
  return calls;
}

const ignored = { panel: 0, player: 0, prevented: 0 };

test("Space belongs to focused controls, including children of buttons", () => {
  for (const control of ["button", "a", "summary", "[role=button]"]) {
    assert.deepEqual(press(" ", { control }), ignored, control);
  }
});

test("background Space toggles exactly once only when a player exists", () => {
  assert.deepEqual(press(" "), { panel: 0, player: 1, prevented: 1 });
  assert.deepEqual(press(" ", { hasPlayer: false }), ignored);
  assert.deepEqual(press(" ", { target: null }), { panel: 0, player: 1, prevented: 1 });
});

test("browser or OS modifiers and prevented events do not trigger shortcuts", () => {
  for (const flag of ["ctrlKey", "metaKey", "altKey", "defaultPrevented"]) {
    for (const key of ["h", "H", " "]) assert.deepEqual(press(key, { [flag]: true }), ignored, flag);
  }
});

test("holding H or Space does not repeat a global shortcut", () => {
  assert.deepEqual(press("h"), { panel: 1, player: 0, prevented: 0 });
  assert.deepEqual(press("H", { shiftKey: true }), { panel: 1, player: 0, prevented: 0 });
  for (const key of ["h", "H", " "]) assert.deepEqual(press(key, { repeat: true }), ignored);
});

test("typing and form controls keep both shortcuts", () => {
  for (const control of ["input", "select", "textarea"]) {
    for (const key of ["h", " "]) assert.deepEqual(press(key, { control }), ignored, control);
  }
  for (const key of ["h", " "]) assert.deepEqual(press(key, { target: { isContentEditable: true } }), ignored);
});
