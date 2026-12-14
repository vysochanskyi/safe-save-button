'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { pickSaveButton, findSaveButton } = require('../src/pickSaveButton');

test('the incident layout: Delete first, Update second -> picks Update', () => {
  const modal = [
    { id: 'delete_btn', text: 'Delete' },
    { id: 'save_btn', text: 'Update' },
  ];
  assert.equal(pickSaveButton(modal), 1);
});

test('old layout: Update first, Delete second -> still picks Update', () => {
  assert.equal(pickSaveButton([{ text: 'Update' }, { text: 'Delete' }]), 0);
});

test('Delete button without an id but with a #delete_text child is never picked', () => {
  const modal = [
    { text: 'Confirm', hasDeleteChild: true },
    { text: 'Confirm' },
  ];
  assert.equal(pickSaveButton(modal), 1);
});

test('no save button at all -> throws, nothing is clicked', () => {
  assert.throws(() => pickSaveButton([{ id: 'delete_btn', text: 'Delete' }]), /not unique: 0/);
});

test('two possible save buttons -> throws instead of guessing', () => {
  assert.throws(() => pickSaveButton([{ text: 'Update' }, { text: 'Confirm' }]), /not unique: 2/);
});

test('expect option: Add mode must say Confirm, Edit mode must say Update', () => {
  const editModal = [{ id: 'delete_btn', text: 'Delete' }, { text: 'Update' }];
  assert.equal(pickSaveButton(editModal, { expect: 'Update' }), 1);
  assert.throws(() => pickSaveButton(editModal, { expect: 'Confirm' }), /not unique: 0/);
});

test('hidden buttons are ignored', () => {
  assert.equal(pickSaveButton([{ text: 'Update', visible: false }, { text: 'Update' }]), 1);
});

test('findSaveButton works on DOM-like elements', () => {
  const el = (id, text, deleteChild = false) => ({
    id, textContent: text, offsetParent: {},
    querySelector: sel => (sel === '#delete_text' && deleteChild ? {} : null),
  });
  const del = el('delete_btn', 'Delete', true);
  const save = el('save_btn', ' Update ');
  const root = { querySelectorAll: () => [del, save] };
  assert.equal(findSaveButton(root), save);
});
