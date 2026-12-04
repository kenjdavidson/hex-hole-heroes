# Hex Hole Heroes — Rules

## Overview

Hex Hole Heroes is a hex-grid golf board game where players navigate a course of holes, using a variety of clubs across different terrain types. Each turn a player selects a club, rolls dice to determine shot quality, and moves their ball the resulting number of hexes toward the hole.

---

## Components

- **Hex Game Board** — one or more hole layouts represented on a hex grid
- **Player Tokens** — one per player, placed on the tee at the start of each hole
- **Club Cards** — Driver (Dr), 3-Wood (3W), 5-Wood (5W), Irons (3i–9i), Pitching Wedge (PW), Gap Wedge (GW), Sand Wedge (SW), Putter (P)
- **2D6 (Power Dice)** — two standard six-sided dice used for all full shots
- **1D12 (Putting Die)** — one twelve-sided die used for putts on the green

---

## Object of the Game

Complete each hole in as few strokes as possible. The player with the lowest total stroke count after all holes are played wins.

---

## Turn Structure

1. **Select a Club** — choose any club appropriate for your current lie and distance.
2. **Declare the Shot** — announce your intended direction and target hex.
3. **Roll the Dice** — roll the appropriate dice for the club type (see below).
4. **Apply the Result** — move the ball the calculated number of hexes.
5. **Check Lie** — determine the terrain of the landing hex (fairway, rough, bunker, water, green).
6. **Pass the Turn** — the next player takes their turn.

---

## Club Base Distances

| Club | Base Distance (Hexes) |
|------|-----------------------|
| Driver (Dr) | 15-18 |
| 3-Wood (3W) | 12-15 |
| 5-Wood (5W) | 10-13 |
| 3-Iron (3i) | 9-12 |
| 4-Iron (4i) | 8-11 |
| 5-Iron (5i) | 7-10 |
| 6-Iron (6i) | 6-9 |
| 7-Iron (7i) | 5-8 |
| 8-Iron (8i) | 4-7 |
| 9-Iron (9i) | 3-6 |
| Pitching Wedge (PW) | 2-5 |
| Gap Wedge (GW) | 2-4 |
| Sand Wedge (SW) | 1-3 |
| Putter (P) | — *(see Putting Mode)* |

---

## Terrain Effects

| Terrain | Effect |
|---------|--------|
| Fairway | No penalty |
| Rough | No penalty currently applied |
| Bunker | Use an Iron or Wedge; subtract 2 from the next 2D6 power roll (minimum 2) |
| Water Hazard | 1-stroke penalty; return to the previous lie |
| Green | Must use Putter |
| Board edge | Shots stop at the last hex on the board |

The simulator currently aims shots at the pin automatically, using the lower
value of the club's distance range plus the power and scatter results. The ball
travels across the hexes to its landing position. The visible topmost terrain
stamp determines the lie; the green's fringe counts as fairway. Every shot adds
one stroke, and a water landing adds one more before returning the ball to its
previous position. A bunker penalty applies to the next shot from that lie.
On the green the putter is selected automatically and uses only the D12.
A hole is complete only after a successful putt from the green; landing on the
pin with another shot does not sink the ball. The status bar shows the final
stroke count and its difference from the hole's par. Reset Hole replays the
same hole from the tee, clearing its strokes, lie, and last shot.

---

## Procedural Holes

A new game starts on a generated 42×36 hex hole. The tee is in the bottom four
rows and the green is in the top four; their full terrain pieces fit on the
board. Three to five line or flower fairway clusters form doglegs between
them, with successive tee, fairway and green anchors 6–10 hexes apart.
Rough neighbors of the fairway have a 15% hazard check: rolls in the first
10% place a two-hex bunker, and rolls in the next 5% place a three-hex water
hazard, provided the whole piece fits on unoccupied terrain. A two-hex-wide
rough or fairway corridor along the route is kept free of hazards for recovery
shots. The generated hole is saved with the game.

---

## Dice Probability & Resolution

### 1. The Power Die (2D6)

All shots (except Putts) require a 2D6 roll to determine the quality of the strike. The outcome is applied as an offset to the Club's base distance.

| Roll (Total) | Wood (Dr, 3W, 5W) | Iron (3i–9i) | Wedge (PW, GW, SW) | Probability |
|:---:|---|---|---|:---:|
| 2 | −6 Hexes | −3 Hexes | −2 Hexes | 2.8% |
| 3–5 | −3 Hexes | −1 Hex | −1 Hex | 25.0% |
| 6–8 | Standard | Standard | Standard | 44.4% |
| 9–11 | −1 Hex | +1 Hex | +1 Hex | 25.0% |
| 12 | −2 Hexes | +2 Hexes | +1 Hex *(Drop/Stop)* | 2.8% |

> **Note on Woods:** A roll of 12 with a Wood is a "Wild Shot" — the extra distance comes with a loss of control (−2 hex offset applied as a misdirection penalty at the GM's discretion).

### 2. Scatter Roll (D12)

For clubs with `scatter > 0`, the d12 determines lateral drift relative to the target line. The final shot vector is computed as `forward offset + scatter offset`, with hard slices and hooks also applying a 1-hex short penalty.

| d12 Roll | Outcome | Vector Effect |
|:---:|---|---|
| 1–6 | Straight | No change to aim line |
| 7–8 | Fade (Right) | 1 Hex Right of target |
| 9–10 | Draw (Left) | 1 Hex Left of target |
| 11 | Slice (Hard R) | 2 Hexes Right + Short 1 Hex |
| 12 | Hook (Hard L) | 2 Hexes Left + Short 1 Hex |

### 3. Putting Mode (D12)

When the ball is on the green, the Putter is the only legal club. The D12 represents the "Touch" required to sink the putt.

| Roll | Result |
|------|--------|
| > Current Distance in Hexes | **Success** — ball sinks |
| ≤ Current Distance in Hexes | **Miss** — ball advances toward hole by the rolled value |
| 12 (any distance) | **Critical Success** — "The Long Bomb", automatic sink |
| 1 (any distance) | **Critical Failure** — "Three-Putt", ball moves 3 hexes away from the hole |

---

## Winning the Game

After all players have completed the final hole, total each player's stroke count across all holes. The player with the **fewest strokes** wins. In the event of a tie, tied players share the victory (or play a sudden-death playoff hole at the group's discretion).

---

## Glossary

| Term | Definition |
|------|-----------|
| **Lie** | The terrain type of the hex where the ball currently rests |
| **Stroke** | Any attempt to hit the ball, including penalty strokes |
| **Drop/Stop** | Ball does not roll past its landing hex (used for certain critical wedge results) |
| **Long Bomb** | A critical-success putt that sinks from any distance |
| **Three-Putt** | A critical-failure putt that pushes the ball 3 hexes away from the hole |
