# safe-save-button

A tiny guard I wrote after an AI-driven browser script deleted every record in an admin panel.

## What happened

I sync casino listing cards in a few admin panels from Excel files, using an AI agent
that drives Chrome and runs JavaScript in the page. The loop opened each card's modal,
changed checkboxes and clicked Save:

```js
document.querySelector('.confirm').click();
```

On one site the **Delete** button had the same class (`.confirm`) and sat **first** in the DOM.
The script "saved" 30 cards and deleted all 30. The checks after each step only looked at
the values the script had changed, so nothing caught it until the list was empty.

## The fix

- Pick the button by its **text**, exclude anything that looks like Delete.
- If there is not **exactly one** candidate, throw — the loop stops instead of guessing.
- Only after the guard passes, auto-accept the browser `confirm()` dialog.
- On a new site: save ONE record, reload, re-open it and check it still exists, then run the loop.

```js
const btn = findSaveButton(document.querySelector('.modal'), { expect: 'Update' });
window.confirm = () => true;   // only after the guard passed
btn.click();
```

## Tests

```bash
npm test        # node --test, no dependencies (Node 18+)
```

The tests cover the incident layout (Delete first), the old layout, a Delete button without an id,
"no save button", "two save buttons", Add vs Edit mode labels and hidden buttons.
