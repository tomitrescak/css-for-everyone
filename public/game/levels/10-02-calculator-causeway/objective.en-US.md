## Mission

Fit the bridge inside its 300px parent, reserving 16px at each end. Collect the gem and reach the portal.

The runner moves automatically. Solid top borders support it.

---

## Watch the starter

The bridge is too short. Watch where the runner falls.

<iframe src="/gem-runner/en-US/responsive-functions/10-02-calculator-causeway/embed/?version=initial" title="Unfinished causeway preview" width="520" height="250" loading="lazy"></iframe>

---

## Compare the edges

The bridge begins 16px inside its parent. The start platform's right edge and gem landing's left edge are the reference edges.

The 16px end regions overlap those neighboring platforms; they are not empty holes.

---

## Try independently

Replace the fixed bridge width. Compare its edges with the neighboring platform edges, then press **Play**.

---

## Code rules

HTML is read-only. Only `.bridge` is allowed. CSS budget: **3**.

Accepted declarations must match one of these exactly:

- `width: 100px`
- `width: calc(100% - 32px)`
- `width: calc(100% - 16px - 16px)`

Other selectors, properties, values, at-rules and CSS escapes are rejected.

---

## Progressive hints

- Find the `.bridge` width. {.fragment .fade-up data-fragment-index="0"}
- Add the two 16px end spaces. {.fragment .fade-up data-fragment-index="1"}
- Subtract that total from the parent's `100%` width. {.fragment .fade-up data-fragment-index="2"}
- Keep spaces around the minus sign; compare both edges and run again. {.fragment .fade-up data-fragment-index="3"}

---

## Successful route

After trying your own change, watch the completed crossing and gem pickup.

<iframe src="/gem-runner/en-US/responsive-functions/10-02-calculator-causeway/embed/?version=solution" title="Completed causeway preview" width="520" height="250" loading="lazy"></iframe>
