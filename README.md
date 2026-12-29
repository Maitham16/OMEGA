# OMEGA

An evolving island with 64 plots, changing seasons, tiny neural controllers, food deliveries, construction and a 100,000-generation experiment.

## Launch

Extract the [complete ZIP](https://github.com/Maitham16/OMEGA/archive/refs/heads/main.zip) and open index.html in a WebGL 2 browser. No accounts, servers, remote models or network connections are required. The [starter](https://github.com/Maitham16/OMEGA/archive/refs/tags/starter.zip) supplies the visual shell, styles and local Three.js library for the coding film. Write world.js, check.js, island.js and studio.js in that order.

Run the checks in the complete folder with a modern Node.js.

```sh
node --test tests.cjs
node check.js 1
node check.js 48
node check.js 144
```

## Experiment

World 17 starts with one creature from each of 64 founders. Step once. Inspect plots 31 and 32. Compare the number of deliveries with the number of shortages they actually cover. A plot shows its new resident and the actions of the previous occupant.

Use First streak and Longest to inspect census results. Drought jumps to the last turn before the shock. Low point shows the worst population during the 24-turn window. Change a checkbox and press New run. Compare runs lists the first 100,000 turns of each run in this session. Use +10,000 to continue the current population with its original settings. Export CSV includes every saved measurement.

Play and Step advance by saved frames. The first 144 turns, every census, the end of each run and the 32 turns either side of generation 50,000 are saved. The model still calculates each generation. The timeline is indexed by saved frame. World number sets the initial population and a separate weather sequence. Random choices by descendants can diverge across runs. Allow a few seconds per run.

## What changes

Each plot has plants, a decaying dwelling and a food store. Both body size and coat thickness have costs. A tiny network maps food balance, cold and storage through one hidden neuron to three binary actions. Creatures can call, improve a home or send food to one neighboring caller. Calls can be wasteful. Building and gifts cost resources. Most successful residents leave one child locally. Neighbors compete to fill vacancies using their surplus. Inheritance can change one of two traits or ten weights.

The census takes the largest connected group of occupied homes above 35% strength. Ties use row order. An active site in that group had both construction and a delivery covering a shortfall during the last 48 turns. At least twelve occupied homes and three active sites earn a pass. Three passing censuses in succession mark a streak. Groups may change between censuses. Disabling either calls or construction makes a pass impossible by definition. Compare population lows and actual food transfers as separate outcomes.

The action set, costs, selection rules and census thresholds are design choices. A streak measures a pattern of local behavior. It cannot establish culture, intent or a complex civilization. All values use invented units. These are digital creatures and this model is for exploration.

## Source

- world.js simulates the island and takes snapshots
- island.js draws the habitat and handles picking and camera controls
- studio.js runs the experiments and export
- check.js and tests.cjs exercise the simulation without graphics

MIT. See assets for the Three.js license.
