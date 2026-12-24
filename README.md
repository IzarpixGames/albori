<p align="center"><img src="img/logo.png" alt="Albori" width="420"></p>

<p align="center"><b>A pixel art world that carries on without you.</b><br>Two people wake up in a land with no names. The rest is up to them.</p>

<p align="center"><a href="https://albori.nicoferretti-2.workers.dev"><b>Play it in the browser</b></a></p>

<p align="center"><img src="grafica/vetrina/copertina.jpg" alt="A camp at sunset, with a village and a temple on the horizon" width="860"></p>

They light the first fire, have children, build a hut and then a village. Villages split up, trade, form alliances and go to war. Two thousand years later there are paved roads, airports and somebody complaining about the traffic.

Nothing is scripted. You can sit back and watch, send a good harvest or a meteorite, or go down and live there yourself.

> *Albori* is Italian for "first light". The game is in Italian too.

## Two thousand years, one century at a time

| Year 1000 | Year 2000 |
|---|---|
| ![A medieval village between woods and water](grafica/vetrina/anno-1000.jpg) | ![A modern city with roads, buildings and planes](grafica/vetrina/anno-2000.jpg) |

Every century has its own houses, vehicles and clothes, and its own people: kings, nuns, miners, ladies with parasols, punks, grandmothers in sunglasses.

![Twelve centuries of inhabitants](grafica/vetrina/persone.png)

Start in the year 1, or enter a world that already has a history, up to the year 2000.

## Go down into it

Pick a people, or go it alone, and become one of them. You get hungry, you age, you can start a family.

- **Explore and work**: gather, build, trade, take on requests, found a village of your own.
- **Walk into buildings**: in the modern cities, offices, schools, shops, hospitals, police stations, museums and airports are open, each with something to do.
- **Take the controls**: horses, carts, boats, pirate ships, balloons and planes.
- **Cause trouble, if you must**: there are seventeen weapons, from the sword to the rocket launcher. People run when they hear a shot, and the law will come for you.

Choose to be mortal, and carry on through your children, or immortal. It works with a keyboard, a controller or an on-screen joypad.

## A world that makes sense

![A battle between two villages](grafica/vetrina/battaglia.gif)

- **Everyone has a day.** Children go to school, adults do their shift and then the shopping. When it rains people look for shelter; when somebody dies, they stop.
- **Discoveries come from what people do.** There are 132, and farmers do not think of the same things as sailors.
- **Four cultures** (woods, snow, sand and coast) shape how a people builds and dresses. Conquerors bring their own style along.
- **Wars are actually fought.** Infantry in front, archers behind, cavalry on the wings, one duel at a time. Whoever takes the Brazier, the village hall, takes the city.
- **Money has consequences.** Barter comes first, then a currency. Print too much and bread goes up, people panic, and rulers lose their seats.
- **Governments change**: councils, kingdoms, parliaments, dictatorships and more, each with its own palace and laws.
- **Nature answers back.** Fire runs with the wind, wolves come down to the pens, the plague arrives by ship.
- **Time passes while you are away.** Close the game, and there will be news when you return.

![A town between snow and sea, with a mammoth and a galleon](grafica/vetrina/mare-e-neve.jpg)

![A lagoon city in 1900](grafica/vetrina/laguna.jpg)

## What comes from the sky

In Divine mode only: twelve dragons, some of which burn roofs while others bring rain to the fields. Eight schools of magic, with cities of their own. Aliens, robots, ghosts and ducks that organise, lay siege and govern. And, if you set him free, an old man with a sleigh.

![Twelve dragons and twelve kinds of breath](grafica/vetrina/draghi.jpg)

![A city of mages](grafica/vetrina/maghi.jpg)

## Two ways to play

| Mode | What you can do |
|---|---|
| **Real** | Watch. |
| **Divine** | Everything: animals, plants, buildings, disasters, wars, dragons, day and night, and going down into the world. |

## Controls

From above:

| | Mac | iPad |
|---|---|---|
| Move | drag, or `WASD` and arrows | drag with one finger |
| Zoom | wheel or trackpad, `+` and `-` | pinch |
| Meet somebody | click | tap |
| Speed | `1` to `8`, `Space` to pause | the buttons at the top, up to 250× |
| Hide everything | `H` | the eye at the bottom right |

Down in the world: arrows or `WASD` to walk, `Shift` to run, `Space` to use what you are holding, `E` to interact, `Q` to change weapon (hold it for the full list), `N` for the map.

## Run it yourself

You only need [Node](https://nodejs.org). There is nothing to install or build.

```sh
git clone https://github.com/IzarpixGames/albori.git
cd albori
npm start
```

The game opens at `http://127.0.0.1:4827`, and your worlds stay on your computer.

### On an iPad

![Albori on an iPad](grafica/vetrina/ipad.jpg)

Open [the web version](https://albori.nicoferretti-2.workers.dev) in Safari and choose *Share → Add to Home Screen*. It becomes a full-screen app that also works offline. Worlds are saved on the device. To host your own copy, `npm run web` prepares a static site in `web/`.

### Moving a world

The arrow on a world's card saves it as an `.albori` file, and *Importa* opens it on another device. If the world is already there, the new copy is added next to it and nothing is overwritten.

## How it is made

Plain JavaScript and a canvas, no dependencies.

- **The engine** (`js/sim`) knows nothing about graphics, so it runs the same in the window, in a worker or in Node. Same seed and same actions, same world.
- **The graphics** (`js/ui`) read the engine's state and draw it, using more than 9,000 sprites.
- **The content** (`contenuti/*.json`) comes in separate packs of resources, recipes, buildings, discoveries, animals and events. New packs also reach worlds that have already started.

```sh
npm run valida                      # check the content
node strumenti/prova.mjs 200 1      # live 200 years without a screen
```

The sprites were drawn with ChatGPT, sheet by sheet, and cut out with `strumenti/taglia.py`.

## License

© 2026 Izarpix. All rights reserved. The code is public so that curious people can read it, but it is **not open source**: you may play the game and see how it works. For any other use, [open an issue](https://github.com/IzarpixGames/albori/issues) and say what you have in mind. Details are in [LICENSE](LICENSE); fonts keep [their own licenses](font/LICENZE.txt).

---

Made by [Izarpix](https://github.com/izarpix-community). Idea and development: [fenicola](https://github.com/fenicola).
