# The Manifold

A turn-based tactical RPG about geometry. In Chapter I, *The Ruined Academy*, four scholars descend through a university where each construction rings twice. A triangle that catches two foes this round can catch its author on the next.

In Chapter II, *The Inverted Cathedral*, the scholars learn to climb through open air. Dodge planes of falling stone, cross spherical shells, and enclose the Architect of Graves inside a tetrahedron.

![The Ruined Academy](game/abbey.png)

## Play locally

Serve the static files from the repository root with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory game
```

On NixOS, you can run the same server without installing Python globally.

```sh
nix shell nixpkgs#python3 -c python3 -m http.server 8000 --bind 127.0.0.1 --directory game
```

Open [localhost:8000](http://localhost:8000). The game uses native JavaScript modules. There is no build or dependency installation. Campaign progress lives in the browser for that origin.

## First expedition

- **Learn to play** (or **Replay first steps**) walks you through two short fights. Follow the glowing outline. Both lessons leave campaign saves untouched.
- **Field study** teaches the Triangle and Compass openings.
- **Practice encounters** lets you face any of the eleven encounters with all twelve advanced techniques. Try building mirror pairs against the Prior or a zero-sum chord against the Cantatrix.
- **I · The Ruined Academy** starts a persistent campaign. Bring home a research folio and bind a chart to open the Rector’s door.

Select a scholar with 1–4. Move up to two orthogonal steps and use one technique, in either order. Use Escape to undo a choice, Space to toggle the forecast, and Commit to finish the activation. The Field book explains enemy patterns and constructions.

## The Inverted Cathedral

Choose Chapter II directly or continue from the Academy after defeating the Rector. The new descent uses a separate save and its own techniques. Returning scholars bring their names and start at full health.

The three numbers on each tile give its column, row and floor. In the first room, follow the white ring to the Nave to escape the red floor. Switch between Stack and individual floors, or rotate the stack with Q and E. Each climb costs one step. Use the forecast before committing. Retry restores the party as it entered the room.

After the first bell, choose a route through the choir. Study the burial plane, rest, and decide whether to risk the rose window. In the vault, use the gold corners for a suggested solution or devise another formation. All four scholars must survive until the Architect lies strictly inside their tetrahedron.

## Development

Use a recent Node.js release (22.18 or newer) for the tests and deterministic combat simulations.

```sh
node --test test.mjs
node balance.mjs
FULL=1 LEVELS=0,1,2 ROOMS=mirror,choir,boss node balance.mjs
```

The Chapter I simulator tries four starting formations with a one-activation lookahead and a twelve-round limit. It reports average rounds, actions, HP lost, and clears. These are diagnostic comparisons, not estimates of human win rates.

| File | Purpose |
| --- | --- |
| `game/space.js` | Shared n-dimensional lattice, vector operations, affine rank and simplex containment |
| `game/lessons.js` | Guided combat using the Academy rules |
| `game/cathedral.js` | Chapter II encounters, party, checkpoint and turn rules |
| `game/tower.js` | Chapter II interface, input and saves |
| `game/volume.js` | Orthographic 3D projection and floor views |
| `game/engine.js` | Combat state, movement, geometry, turn resolution, and expeditions |
| `game/encounters.js` | Enemy patterns, boss phases, and difficulty |
| `game/disciplines.js` | Training, mastery paths, and save migration |
| `game/main.js` | Board, menus, input, audio, and local saves |
| `game/animation.js` | Target previews and combat animations |

The bundled fonts have their own licenses in [sans-license.txt](game/sans-license.txt) and [serif-license.txt](game/serif-license.txt).
