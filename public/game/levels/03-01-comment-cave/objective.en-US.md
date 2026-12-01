## Comment Cave

Close the unfinished CSS comment so the existing `.bridge` rule can apply. Then collect the gem and reach the portal.

The runner moves automatically. In this game, solid borders form floors the runner can stand on.

The striped `.cave-barrier` has a fixed dashed border, which is passable. A solid side border would stop the runner like a wall. The bridge's border width is fixed at 3px; its style still needs the CSS rule.

HTML is read-only. Your CSS budget is **3 points**: one selector costs 2 points, and one declaration costs 1. The existing `.bridge` selector and its single `border` declaration use the full budget.

---

## Try it first

Run the starter before opening the hints. Watch the working ground, then the bridge.

<iframe src="/gem-runner/en-US/css-foundations/03-01-comment-cave/embed/?version=initial&amp;speed=1&amp;delay=2500" title="Starter route preview" width="520" height="250" loading="lazy"></iframe>

---

## Hint 1: where to look

Compare the working ground with the bridge. Inspect the CSS immediately above the `.bridge` rule.

---

## Hint 2: what differs

The ground has a solid border. The bridge's rule is present in the editor, but the browser does not apply it.

The visible `/* bridge note */` on the bridge is ordinary HTML text, not the CSS comment and not a game object.

---

## Hint 3: what to try

Find the opening `/*` in CSS. Close that comment **before** the `.bridge` rule, leaving the rule intact.

---

## Hint 4: verify

Run again. Check that the bridge has a solid border, the runner collects the gem, and reaches the portal.

The completion check examines rendered border styles, not CSS source syntax. Check your CSS too: the score cannot verify that you repaired the comment or left the existing rule intact.

---

## Repaired route

After your attempt, compare your run with this one.

<iframe src="/gem-runner/en-US/css-foundations/03-01-comment-cave/embed/?version=solution&amp;speed=1&amp;delay=2500" title="Repaired route preview" width="520" height="250" loading="lazy"></iframe>
