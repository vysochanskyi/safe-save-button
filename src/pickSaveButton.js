'use strict';
// Picks the one "save" button in an admin modal, by its text, never by position.
//
// Background: in one admin panel the Delete button had the same CSS class as Save
// (`.confirm`) and came FIRST in the DOM. A sync loop that did
//   document.querySelector('.confirm').click()
// clicked Delete on every card it opened and wiped all 30 records.

const SAVE_TEXT = /^(update|confirm|save)$/i;

/**
 * @param {Array<{id?: string, text: string, visible?: boolean, hasDeleteChild?: boolean}>} buttons
 *   plain descriptions of every `.confirm` element in the modal, in DOM order
 * @param {{expect?: string}} [opts] expected label, e.g. "Update" in edit mode
 * @returns {number} index of the save button in `buttons`
 * @throws if there is not exactly one candidate, so a loop stops instead of guessing
 */
function pickSaveButton(buttons, opts = {}) {
  const candidates = [];
  buttons.forEach((b, i) => {
    const text = (b.text || '').trim();
    if (b.visible === false) return;
    if (b.id === 'delete_btn' || b.hasDeleteChild) return;
    if (/delete|remove/i.test(text)) return;
    if (!SAVE_TEXT.test(text)) return;
    if (opts.expect && text.toLowerCase() !== opts.expect.toLowerCase()) return;
    candidates.push(i);
  });
  if (candidates.length !== 1) {
    throw new Error(`save button not unique: ${candidates.length} candidates`);
  }
  return candidates[0];
}

/** Browser helper: describe the real DOM elements, then pick. */
function findSaveButton(root, opts) {
  const els = [...root.querySelectorAll('.confirm')];
  const idx = pickSaveButton(els.map(e => ({
    id: e.id,
    text: e.textContent,
    visible: e.offsetParent !== null,
    hasDeleteChild: !!e.querySelector('#delete_text'),
  })), opts);
  return els[idx];
}

module.exports = { pickSaveButton, findSaveButton };
