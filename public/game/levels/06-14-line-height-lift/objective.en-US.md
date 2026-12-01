## Mission

Make the event label less cramped. Lift its solid carrier, collect the gem, and reach the portal.

Press **Play**: the runner moves automatically. You edit the environment.

---

## The route

The runner can step up at most **20px** onto a solid border. It can drop onto a lower surface.

Heights below are measured from the top of the 300px-high world. A smaller number is higher.

The start's solid top is at **240px**; the gem ledge's is at **220px**.

---

## Measure the carrier

The carrier's bottom stays at **300px**. Its auto height contains two lines of **20px** text, no padding, and a **3px border** at both top and bottom.

At the starter `0.6`, each line is 12px. The carrier is 30px tall, so its top is at **270px**: 30px below the start and 50px below the ledge.

---

## Watch the starter

Watch the runner stop at the high ledge.

<iframe src="/gem-runner/en-US/content-and-typography/06-14-line-height-lift/embed/?speed=1&amp;delay=2500&amp;version=initial" title="Starting route preview" width="520" height="250" loading="lazy"></iframe>

---

## Your task and rules

Change `.label`'s `line-height`, then press **Play**. Reach the portal and collect the gem.

HTML is read-only. Only `.label` and these exact values are allowed: `0.6`, `1`, `1.2`, `1.5`, `1.6`, `1.8`. Other selectors, properties and values, at-rules, escapes, and `!important` are rejected.

**CSS budget: 3 points** — 2 for the selector and 1 for the declaration. You have 2 lives and 20 seconds for full time credit.

Before opening the hints, choose a value and calculate whether the runner can reach both solid tops.

---

## Hints

- Multiply 20px by the unitless value to find the height of each line. {.fragment data-fragment-index="0"}
- Add the two line heights and both 3px borders to find the carrier's height. {.fragment data-fragment-index="1"}
- Subtract that height from 300px to find the carrier's top. Compare it with the start and ledge: each upward step must be at most 20px. {.fragment data-fragment-index="2"}
