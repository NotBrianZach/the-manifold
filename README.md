# The Manifold

A turn-based tactical RPG about geometry. In Chapter I, *The Ruined Academy*, four scholars descend through a university where each construction rings twice. A triangle that catches two foes this round can catch its author on the next.

In Chapter II, *The Inverted Cathedral*, the scholars learn to climb through open air. Dodge planes of falling stone, cross spherical shells, and enclose the Architect of Graves inside a tetrahedron.

In Chapter III, *The Unwritten Library*, every room is a chart of the same place, and the veil between two rooms is a map rather than a step sideways. Learn what each crossing does to your coordinates, turn a column of enemies into a line across worlds, and trap the Author inside a four-dimensional simplex.

![The scholars approach the Academy](game/descent.png)

## The Chronicle

Four scholars came down to supper. Someone had laid five places.

Open **Chronicle** on the title screen to read the kitchen ledger. Encounters across all three chapters add pages, including different accounts from the two choir routes. The final choice changes the afterword and can be revisited from the Library ending. The Chronicle lives in its own browser save and recovers known milestones from older campaigns.

## Play locally

Serve the static files from the repository root with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory game
```

On NixOS, you can run the same server without installing Python globally.

```sh
nix shell nixpkgs#python3 -c python3 -m http.server 8000 --bind 127.0.0.1 --directory game
```

Open [localhost:8000](http://localhost:8000). The game uses native JavaScript modules. There is no build or dependency installation. Campaign progress lives in the browser for that origin, in three separate saves.

## Start screen

The game opens on three saves, with Settings and the game guide below them. Each save is a separate campaign with its own Academy, Cathedral and Library, and its row shows the week or chapter reached, the standing roster and how many scholars it has buried. Choose one to see the chapters. **Saved games** returns here from the chapter list or from Settings.

A campaign saved before there were three is Save 1, in the week you left it. It keeps the original storage keys, so nothing has to be moved.

**Erase** clears all three chapters of one save and nothing else. The Chronicle is shared by all three, so its pages survive.

`game/startscreen.js` and `game/startscreen.css` are the same files in every game on aireadalong.com/games. Change them in all of them together. This game's colours for it are in `game/binding.css`.

## First expedition

- **Learn to play** (or **Replay first steps**) walks you through two short fights. Follow the glowing outline. Both lessons leave campaign saves untouched.
- **Field study** teaches the Triangle and Compass openings.
- **Practice encounters** lets you face any of the eleven encounters with all twelve advanced techniques. Try building mirror pairs against the Prior or a zero-sum chord against the Cantatrix. The Prior’s axis alternates between a row and a column, so a formation that answers one usually fails the next; four scholars on the corners of a rectangle centred on the crossing are paired across both at once.
- **I · The Ruined Academy** starts a persistent campaign. Bring home a research folio and bind a chart to open the Rector’s door.

Select a scholar with 1–4. Move up to two orthogonal steps and use one technique, in either order. Use Escape to undo a choice, Space to toggle the forecast, and Commit to finish the activation. The Field book explains enemy patterns and constructions.

## The vacant chairs

In the Academy, the evening coach brings two candidates for each discipline. Compare their traits under **Recruitment**. Hiring costs 2 silver and selects the novice for the next descent. The roster holds twelve. Use **Change** to release a reserve.

At zero HP a scholar falls. Move a companion next to them and use **Carry** before the end of the following round, or win in time to rescue them. A wipe kills everyone still on the board. Check the Memorial for their last technique and the room where they fell.

A rescue, a broken bond or a break at six strain can leave an affliction. A scholar can have one at a time. A Chapel cure costs 3 silver and also clears strain. Reserves recover HP while resting, but keep their affliction until treated.

## The margins

Every scholar keeps a margin of their own, and it fills with what happens to the person rather than what the discipline can do. Each line is written in the voice of their discipline, so the Surveyor, the Penitent, the Fencer and the Physician say four different things about the same event.

The Academy writes ten: a first week survived, a weight carried for someone else, being carried yourself, a first affliction, a rank closed at six strain, a mastery chosen, a discharge from the Chapel, a bonded friend buried, the full instrument case at five experience, and five weeks of service. The Cathedral keeps its own four — the first bell, a rank closed under it, standing the fourth corner when the Architect's shell broke, and reaching the last vault having never once fallen. The Library keeps three: a first crossing of the veil, the fifth leaf, and the binding of the Author.

A margin is earned from play and never granted. A scholar who never falls never earns *Carried*; one who always breaks alone never earns a closed rank. Field study writes nothing — practice is not a life. The newest line sits beside their numbers in the roster, and **Read the margin** opens the whole arc.

Three lines make a scholar **composed**, and that is the only thing a margin changes: they shed one extra point of strain wherever strain is recovered — at the week's end, at camp, and between the Cathedral's chambers. It is strain and not guard on purpose. A flat point of guard at reveal reads like the smallest unit in the game, and in most rooms it is, but in the long ones it is not: measured, it took the Glass Cloister from 34 HP lost to 15.75 and turned its three-clears-in-four into four, which would have quietly settled a room that was deliberately left alone. Strain touches the break clock instead — the thing a margin is about — and the balance tables are identical with it on and off.

The Library has no roster at all; it rebuilds its party for every encounter. Its margins are therefore kept by discipline rather than by person, which is the chapter's own subject: the chair persists even when the body does not.

A margin belongs to the individual, not the chair. When a scholar dies their margin follows them into the Memorial — inscribed before burial, so a rank closed in the fight that killed them is still recorded — and their successor begins with an empty one.

## Quirks

A trait is given at the coach and never changes. A quirk is earned, and it does change the numbers. Every scholar keeps a record of their descents: foes felled, wounds taken, breaks, falls, rescues and the work of their own discipline. Quirks are read from that record, never rolled, so two scholars with the same record earn the same quirks.

Each homecoming can add at most one **gift** ✚ and one **burden** ⛓, up to three of each. When several are due, the hardest-won is written first. A Surveyor whose constructions keep catching foes becomes a *Marginalian* and banks an extra folio. A Penitent who takes blows under a Vow is *Late-waking*, a Fencer who lands ripostes is *Quick-footed*, and a Physician who heals others is *Lamp-tending*. Take ten wounds over four descents without falling or breaking and a scholar may be *Unbroken*, with 2 extra guard on the first round while unhurt. Break three times and they are *Flinching*, taking 1 more strain from every source.

Quirks can shift guard, Brace, steps, damage taken, strain, healing, and the silver and folios a cleared room pays. They last for that scholar's life: the Chapel does not cure a burden, and a successor starts with a blank record. They appear beside the scholar on the roster; point at one to read its effect. Field study and practice encounters earn nothing, and quirks belong to the Academy alone.

## Closing ranks

A break is not always a ruin. When strain reaches six, the game looks at where everyone is standing. With two standing companions within 2, the scholar can **take hold** instead, and no affliction follows.

Which virtue arrives is decided by the moment, never by a roll. A companion already down makes it **Courageous** — three steps instead of two, and healing from others arrives whole. Otherwise, being at half health or below makes it **Stalwart** — 2 extra guard at reveal, and Brace gives 1 more. A clean break makes it **Focused**, which grants 1 guard at reveal to every companion within 2.

A virtue lasts the expedition and costs nothing, but it is not a cure. An affliction carried in from an earlier week still bites, and still costs 3 silver at the Chapel. The scholar who breaks alone chooses between Detachment and Fixation exactly as before.

The Cathedral closes ranks by the same rule, read with its own ruler. A break there costs a step and the starting guard rather than an affliction, so taking hold is what keeps them; the chapter measures “within 2” as the squared distance it already uses for Shelter and Hammer, through a lattice where a climb is a step like any other. There is no choice to make and no prompt — the bell rings, the cathedral looks at who is still standing, and the scholar holds or does not. A scholar who holds takes no further strain for the rest of the descent, and a virtue earned in a chamber you then retry is not kept, because Retry returns the party as it entered.

For a new Cathedral or Library run, turn on **Mortal company** before starting to make deaths permanent within that chapter. There is no rescue round in this mode. Choose one of two successors for each empty chair. Damage on three occasions leaves a lasting affliction. Retrying preserves wounds, deaths and new appointments. Existing saves keep their original rules.

## Reading the engravings

Ability symbols appear on commands and on the board. The Academy animates committed plans. The Cathedral and Library trace techniques during planning so you can inspect a projection and undo it. Turn off Motion in Settings or use the system reduced-motion preference to skip the effects.

## The Inverted Cathedral

Choose Chapter II directly or continue from the Academy after defeating the Rector. The new descent uses a separate save and its own techniques. Returning scholars bring their names and start at full health.

The three numbers on each tile give its column, row and floor. In the first room, follow the white ring to the Nave to escape the red floor. Switch between Stack and individual floors, or rotate the stack with Q and E. Each climb costs one step. Use the forecast before committing. With Mortal company off, Retry restores the party as it entered the room.

After the first bell, choose a route through the choir. Study the burial plane, rest, and decide whether to risk the rose window. In the vault, use the gold corners for a suggested solution or devise another formation. All four scholars must survive until the Architect lies strictly inside their tetrahedron.

## The Unwritten Library

Choose III on the title screen or continue after the Architect. Pilgrim starts with one scholar, one floor and two copies of a room. Follow the white ring to cross. The hollow letter marks the corresponding square. Check the forecast, choose Ray, then commit. Committed turns are saved separately from the other chapters.

The ten encounters introduce one idea at a time. Beginning with the fourth, use **Show a move** if you want an example. Turn hints off for independent play. Revisit unlocked encounters from the Library entrance. Your party starts each encounter at full health.

Each position is a one-based vector (column, row, floor, room). The final board has 5 × 5 × 3 × 3 positions. The boards share a camera and floor selection. The all-floors view shows every slice at once. A quarter turn in the floor–room plane can bring three enemy parts into alignment for Transversal. At the seal, the Witness holds the fifth corner. Any full-dimensional simplex with the seal strictly inside succeeds.

### The correspondence

A room is a chart, not a slice. Each one keeps its own column, row and floor, and a veil is how one room writes the other's squares. Deeper in the Library that writing is rewritten, and the rule in force is printed above the boards and explained under Field notes.

| Leaves | Erased ↔ Written | Written ↔ Unwritten |
| --- | --- | --- |
| 1–3 | the same square | the same square |
| 4–5 | columns reversed | the same square |
| 6–7 | columns reversed | rows read as columns |
| 8–10 | the floor leans into the column | rows read as columns |

Three things follow, and the Library means all three. Distance is read from the room you stand in, so the same pair of squares can be within reach from one side of a veil and out of reach from the other. A hazard is written in one room and read in yours, so one line of attack falls on different columns in different rooms. And where a veil would send a square off the board there is no counterpart at all and no crossing: the hollow letter is missing, and you step to where the rooms still meet and cross from there.

## Development

Use a recent Node.js release (22.18 or newer) for the tests and deterministic combat simulations.

```sh
node --test test.mjs
node balance.mjs
FULL=1 LEVELS=0,1,2 ROOMS=mirror,choir,boss node balance.mjs
QUIRKS=Unbroken+Thrift ROOMS=mirror node balance.mjs
WEEKS=4 N=2 ROOMS=mirror node balance.mjs
```

The Chapter I simulator tries four starting formations with a one-activation lookahead and a twelve-round limit. It reports average rounds, actions, HP lost, and clears. These are diagnostic comparisons, not estimates of human win rates.

`QUIRKS` gives the whole party the named quirks and prints the rooms with and without them. `WEEKS` plays that many real descents first and uses whatever quirks each party earned, which is the fairer test: hand-picked sets may never occur together. `N` sets the number of trials, of which sixteen are distinct, and `FROM` picks the first, so a long run can be split across processes.

After changing any script or stylesheet in `game/`, run `node release.mjs`. It moves every `?v=` reference to the next version so returning players never load a mix of old and new files. The tests fail if you forget.

| File | Purpose |
| --- | --- |
| `release.mjs` | Moves the cache version and records what it contains |
| `game/chronicle.js` | Shared story pages, chapter emblems, journal and ending choice |
| `game/binding.css` | Chapter selection, route maps and journal styling |
| `game/library.js` | Chapter III moves, encounters, spatial techniques and suggested actions |
| `game/atlas.js` | Synchronized room views, previews, lessons and chapter saves |
| `game/space.js` | Shared n-dimensional lattice, charts and transition maps, vector operations, affine rank and simplex containment |
| `game/lessons.js` | Guided combat using the Academy rules |
| `game/cathedral.js` | Chapter II encounters, party, checkpoint and turn rules |
| `game/tower.js` | Chapter II interface, input and saves |
| `game/volume.js` | Orthographic 3D projection and floor views |
| `game/engine.js` | Combat state, movement, geometry, turn resolution, and expeditions |
| `game/encounters.js` | Enemy patterns, boss phases, and difficulty |
| `game/disciplines.js` | Training, mastery paths, and save migration |
| `game/slots.js` | The three saves, their storage keys and the summary of each |
| `game/annals.js` | Per-scholar margins: the six beats and the four voices |
| `game/quirks.js` | Gifts and burdens, and the record that earns them |
| `game/main.js` | Board, menus, input, audio, and local saves |
| `game/faculty.js` | Traits, afflictions, virtues, applicants and mortal companies |
| `game/illuminations.js` | Command seals and projected geometry effects |
| `game/combat.css` | Battle frames, recruitment and spell animations |
| `game/animation.js` | Target previews and combat animations |

The bundled fonts have their own licenses in [sans-license.txt](game/sans-license.txt) and [serif-license.txt](game/serif-license.txt).
