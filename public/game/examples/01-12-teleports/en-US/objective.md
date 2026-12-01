## Mission: reach the portal through two teleport pairs

Two chasms block the route. Each is crossed by a teleport pair: a `.teleport.start` that the runner touches, and a `.teleport.end` that it lands on. The game pairs them by **background color**, so a orange start sends the runner to the orange end and a blue start sends it to the blue end.

### Observable checks

- Every teleport start and end has its own `background-color`.
- Each start has exactly one end with the same computed background color.
- The orange pair and the blue pair use clearly different colors.
- The runner reaches the portal without losing all health.

HTML is fixed for this example. Colors are set inline on the endpoints, so a pair works only when both blocks carry the same color.
