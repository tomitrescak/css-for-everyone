import { it, assert } from 'skillpies-testing';
import { click, getByLabelText, getByText, container } from 'dom-testing';

function element(selector) {
  const result = container.querySelector(selector);
  assert.exists(result);
  return result;
}

function styles(node) {
  return node.ownerDocument.defaultView.getComputedStyle(node);
}

async function frame(node) {
  await new Promise(resolve => node.ownerDocument.defaultView.requestAnimationFrame(resolve));
}

// Range/color inputs need a complete value; type() simulates text entry.
function input(node, value) {
  node.value = value;
  node.dispatchEvent(new node.ownerDocument.defaultView.Event('input', { bubbles: true }));
}

async function settled(node, check) {
  const deadline = Date.now() + 2000;
  while (true) {
    try { check(); return; } catch (error) {
      if (Date.now() >= deadline) throw error;
      await frame(node);
    }
  }
}

it('changes card color and corner radius, shows their values, and resets the example', async () => {
  const reset = getByText('Reset example');
  await click(reset);
  await frame(reset);
  const preview = element('#preview');
  try {
    input(getByLabelText('Accent color'), '#be123c');
    input(element('#radius'), '48');
    await settled(preview, () => {
      assert.equal(styles(preview).backgroundColor, 'rgb(190, 18, 60)');
      assert.equal(styles(preview).borderTopLeftRadius, '48px');
    });
    assert.equal(element('#accent-output').textContent, '#be123c');
    assert.equal(element('#radius-output').textContent, '48px');
    assert.equal(element('#css-radius-output').textContent, '48px');
    input(element('#radius'), '0');
    await settled(preview, () => assert.equal(styles(preview).borderTopLeftRadius, '0px'));
    await click(reset);
    await frame(reset);
    await settled(preview, () => {
      assert.equal(styles(preview).backgroundColor, 'rgb(109, 74, 255)');
      assert.equal(styles(preview).borderTopLeftRadius, '18px');
    });
    assert.equal(getByLabelText('Accent color').value, '#6d4aff');
    assert.equal(element('#radius').value, '18');
    assert.equal(element('#accent-output').textContent, '#6d4aff');
    assert.equal(element('#radius-output').textContent, '18px');
    assert.equal(element('#css-radius-output').textContent, '18px');
  } finally {
    await click(reset);
    await frame(reset);
  }
});
