# The Manifold

A turn-based tactical RPG about geometry. In Chapter I, *The Ruined Academy*, four scholars descend through a university where each construction rings twice. A triangle that catches two foes this round can catch its author on the next.

![The Ruined Academy](dist/abbey.png)

## Play locally

Serve the static files from the repository root with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On NixOS, you can run the same server without installing Python globally.

```sh
nix shell nixpkgs#python3 -c python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost:8000](http://localhost:8000). The game uses native JavaScript modules. There is no build or dependency installation. Campaign progress lives in the browser for that origin.

## First expedition

- **Field study** teaches the Triangle and Compass openings.
- **Practice encounters** lets you face any of the eleven encounters with all twelve advanced techniques. Try building mirror pairs against the Prior or a zero-sum chord against the Cantatrix.
- **Begin expedition** starts a persistent campaign. Bring home a research folio and bind a chart to open the Rector’s door.

Select a scholar with 1–4. Move up to two orthogonal steps and use one technique, in either order. Use Escape to undo a choice, Space to toggle the forecast, and Commit to finish the activation. The Field book explains enemy patterns and constructions.

## Development

Use a recent Node.js release (22.18 or newer) for the tests and deterministic combat simulations.

```sh
node --test test.mjs
node balance.mjs
FULL=1 LEVELS=0,1,2 ROOMS=mirror,choir,boss node balance.mjs
```

The simulator tries four starting formations with a one-activation lookahead and a twelve-round limit. It reports average rounds, actions, HP lost, and clears. These are diagnostic comparisons, not estimates of human win rates.

| File | Purpose |
| --- | --- |
| `dist/engine.js` | Combat state, movement, geometry, turn resolution, and expeditions |
| `dist/encounters.js` | Enemy patterns, boss phases, and difficulty |
| `dist/disciplines.js` | Training, mastery paths, and save migration |
| `dist/main.js` | Board, menus, input, audio, and local saves |
| `dist/animation.js` | Target previews and combat animations |

The bundled fonts have their own licenses in [sans-license.txt](dist/sans-license.txt) and [serif-license.txt](dist/serif-license.txt).
