## Trigger boxes

Every `.trigger` uses its rendered bounding box and does not need a border. A trigger may also be a `.gem`, `.health`, `.spike`, or `.portal`.

---

## Health and damage

Spike contact inside the hitbox removes all remaining hearts in one collision update. The hitbox leaves a 5px safe margin at each horizontal end of the rendered spike. Solid borders and triggers are evaluated continuously.
