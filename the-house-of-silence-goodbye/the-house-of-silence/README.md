# The House of Silence

A first-person horror game built with Three.js (r128). The house is made from code
(no image or audio files). Four characters use 3D models; see CREDITS.md.

## Run it

The game loads its scripts as separate files, so it must be served over http
(opening `index.html` by double-click will not work).

- VS Code: install **Live Server**, right-click `index.html`, **Open with Live Server**
- Node.js: `npx serve` in this folder, then open the address it prints
- Python: `python -m http.server 8000`, then open http://localhost:8000

Add `?skip` to the address (for example `http://localhost:3000/?skip`) to unlock the upstairs doors for testing.

## Controls

| Key | Action |
| --- | --- |
| W A S D | move |
| Shift | run (uses stamina) |
| Mouse | look (click and drag if the mouse is not captured) |
| E | interact / take / hide |
| F | flashlight on and off |
| Left click / R | swing the sword (from the castle armory) |
| Right click / Q (hold) | raise the shield |
| B | open or close the bag (items and journal) |
| H | show or hide the guide arrow |
| G | make the guide arrow follow the optional objective (or go back) |
| Esc | release the mouse (click to capture it again) |

## Folder layout

```
index.html          page and HUD elements; loads the scripts below in order
css/style.css       styles for the HUD, cover screen and ending screen
js/
  config.js         shared constants and the ?skip test flag
  main.js           the game loop
  core/
    scene.js        renderer, scene, camera
    helpers.js      textures, materials, box/plane builders, interactable list, obstacles
    audio.js        generated sound effects (Web Audio)
    ui.js           messages, inventory list, ending screen
    props.js        furniture built from primitives (doors, chairs, lamps, rugs, keys, ...)
    lighting.js     ambient light, flashlight beam and the flashlight in hand
  systems/
    lily.js         Lily's ghost
    chase.js        chase and hiding state (the upstairs chase is switched off)
    finale.js       the demon chamber and the good and bad endings
    hallway-events.js  upstairs hallway: a watching figure, Lily at the far end leaving a drawing, a door that opens as you pass
    haunting.js     unexpected events: doors opening, furniture shifting, footsteps, scrapes, the music box, flickers
    menu.js         opening story, title screen, settings, how to play
    secret-ending.js  the secret ending (the police were never outside)
    interaction.js  what happens when you press E on each object
    objectives.js   the objective shown at the top-left (first unfinished task) and where it is
    guide.js        the guide arrow: finds the walking route to the objective (H to hide)
    atmosphere.js   red pulse near danger and the crosshair ring
    player.js       input, movement, walkable areas, stairs height, stamina
  world/
    bedroom.js      Lily's bedroom (start)
    hallway.js      upstairs hallway, portraits, Elena's first appearance
    study.js        study, police report and Elena's diary
    master-bedroom.js   master bedroom, mirror scene, locket
    stairs.js       stairs down, foyer and dining room shells, cellar key
    kitchen.js      kitchen, utility closet (axe), pantry, boarded cellar door
    basement.js     basement rooms, generator, tape recorder, sealed door
    dining-room.js  dining room details and scares
    living-room.js  living room, animated TV, fireplace photographs
    foyer.js        fuse box, grandfather clock and the knocking
    storage-room.js upstairs storage room: rocking horse, crib, music box
    bathroom.js     upstairs bathroom: the mirror that writes
    library.js      first-floor library: shelves, falling books, family tree
    tea-table.js    the tea table in the kitchen
    final-walk.js      after the altar: the truth (if found), a walk back to the front door with Lily's checkpoints, and cold relit rooms
    returns.js          returning to a room changes it once (the chair, the dining chairs, the mobile, and more)
    tension.js          tension that rises in the dark and near danger: heartbeat, closing screen edges, sudden silences, whispers at clues
    room-upgrades.js    study cabinet, bathroom mirror that changes, laundry handprint
    ground-atmosphere.js  ground floor: dust in the air, flickering wall lamps, creaking floorboards, a hidden wallpaper panel in the library with a newspaper inside
    kitchen-passage.js  the kitchen, pantry and cellar stairs, dressed as a passage: a portrait, a stopped clock, a flickering lamp
    ballroom.js         the room south of the library, now a kitchen with counters, a stove, a sink and a dining table
    ballroom.js     first-floor ballroom: piano that plays itself, dancing ghosts
    guest-rooms.js  the guest room and the nailed room (both doors open)
    linen-room.js   ground-floor laundry room off the kitchen: swaying sheets and a figure that moves when unseen
    nursery.js      upstairs nursery (opens with the music box): crib, rocking chair, mobile
```

Scripts are plain (non-module) files that share one global scope, so the order in
`index.html` matters: helpers first, then props, then the rooms, then the systems that use them.

## Lily's bedroom

`js/world/bedroom.js` holds the bedroom's furniture and the clues left in it. The hidden pencil writing under the bed reads only with the flashlight on. The bedroom door opens from the start.

## Missions

The five missions are in `js/systems/objectives.js`: `MISSIONS` holds their names and `MISSION_OF` says which objective step belongs to which mission. The top-left card shows the current mission, and a banner and journal entry mark each mission complete.

## Horror events

`js/systems/haunting.js` fires unexpected events at random intervals. They never happen while Elena or the demon is close, and the event timers are in `hauntTimers`. Doors only open on their own once their story gate is open.

## Changes in the house

The family photograph changes the first time you look at it for a few seconds. A shadow slides across the bedroom's east wall when no one is watching. Taking the notebook turns the bedside lamp red. Reading the strange drawing stops the curtains. The scratches behind the toy chest only read with the flashlight on.

## Endings and where they come from

- **True:** read at least 7 clues, play the tape, open the nailed room, then place the items on the altar. Text cards tell the truth first (`TRUTH_CARDS` in `js/systems/finale.js`).
- **Good:** place the items on the altar without the full truth. Lily and Elena are reunited and you walk out of the front door.
- **Bad:** after the demon appears, run to the front door while the house shakes.
- **Secret:** the police were never outside. You need the three police clues, the fuse, the knocking, three optional objectives done (press G to follow them), the police badge (in the dark behind the crates in the storage room, found with the flashlight), and then the front door. See `js/systems/secret-ending.js`.

## The altar

`js/world/altar.js` holds the altar: four pedestals (`PEDESTAL_POS`), the ring marked on the floor (`RING_RADIUS`), the offerings (`OFFERINGS`) and the ritual finale. The sealed door opens with the four stone pieces hidden in the basement (`js/world/basement.js`), or with the power on and the old doll and handwritten letter in your bag.

## Ground-floor layout


## Final walk

After the altar, `js/systems/final-walk.js` starts the walk back to the front door. Lily speaks at five checkpoints (storage, stairs, pantry, dining room, foyer). The dining room candles relight, the ground-floor lights turn cold, and Elena is freed. Reaching the foyer starts the reunion at the door.

## The attic

`js/world/attic.js` holds the attic. A hatch in the upstairs hallway ceiling (press E) lowers a ladder. Climbing it reaches the attic, where three keepsakes are hidden. They form the optional objective "Found Lily’s keepsakes". The attic is floor 3 in `floorOf`, and its ladder height is in `levelY`.

## The attic

`js/world/attic.js` holds the attic at the upstairs hallway's far end, by the window. E on the hatch cord pulls the ladder down (with a cinematic slide and groan), and E again pulls it back up. Stand at the foot of the ladder and press E to climb it. The keepsakes there are the optional objective "Found Lily’s keepsakes".

## Elena's scare in the last hallway

`js/systems/guest-scare.js`. Elena stands at the window at the end of the upstairs hallway, then walks into the room with the cracked mirror and cries. When you reach the doorway she says "Oh, Lily… I’m sorry", turns around, sees you and runs, and the door slams shut. Open it again and she is gone. It happens once.

## Lily's voice in the house

Lily is never seen in the house. Her voice comes through as an echo, as lines of text and sound. In the Netherworld, her soul is visible and glows.

## Lily and IT's full form (stage four)

After her rescue, Lily walks a step behind you. The first time IT catches you, the camera turns to its full form for a close-up (horns, long arms and claws) before you are dragged back.

## The throne room and the escape (stage three)

At the hall's north end, Lily's soul stands by the red sigil. Speak to her (E) to hear her story. Then IT wakes: the gate closes, and IT hunts you through the hall. Hide behind a pillar for about six seconds and IT returns to its throne and the gate lifts again. Get to the courtyard, and Lily's soul is freed. The true ending now also needs her rescue.

## The castle of IT (stage two)

The castle is hollow now. A winch in the courtyard lifts the gate (E). Inside is a hall with pillars, statues, paintings of IT and a girl, three cells whose souls speak when you come near, chains from the roof, and a red sigil on the floor. The throne room behind the hall, Lily's soul, IT's full appearance and the escape are still to be built.

## The Netherworld (stage one, extended)

Title screen first. START GAME plays the opening story, then the game begins. After the fourth offering the portal opens. The route runs across the bridge of ashes to the castle gate, where IT's shadow, footsteps and voice first appear. The castle interior, Lily's rescue and the escape are still to be built.

## The Netherworld (stage one)

`js/world/netherworld.js` holds the portal, which opens above the altar after the four offerings, and the Netherworld's first area, built far away at x 1000. In it there is lava, black mountains, a distant castle, lost souls who speak when you approach, and a return gate. Returning takes you back to the altar chamber, and the house's final walk then continues.

## Settings

`settings` in `js/config.js` holds the defaults for mouse sensitivity, sound and music volume and graphics quality. The settings menu changes them live.

## Endings

- **True:** read at least 7 clues, play the cassette tape, open the nailed room, then place the three memory items on the altar. Lily's truth is shown as text cards first.
- **Good:** bring the locket, Lily's drawing and the family photograph to the altar in the demon chamber. Lily and her mother are reunited and the demon is gone; walk out through the front door into the morning.
- **Bad:** run back up the cellar stairs after the demon appears, then reach the front door while the house shakes like an earthquake.
- **Secret:** install the fuse (kitchen counter, fuse box in the foyer), wait for the clock and the knocking, press E on the front door to call out, read the three police clues (foyer corkboard x2, study police report), then press E on the front door again.

## Size of the house

`PLAYER_SCALE` in `js/config.js` makes the player smaller (and slower), which makes every room feel bigger without changing any coordinates. Lower it for a bigger-feeling house, raise it towards 1 for a smaller one.

## Where to change things

- New room? Put `buildFloor = N;` (0 upstairs, 1 ground floor, 2 basement) at the top of its file, so its furniture only blocks that floor. Add its floor area to `WALK_AREAS` in `js/systems/player.js` with the same floor number.

- Add or move a wall or room: the matching file in `js/world/`, plus the `WALK_AREAS` list in `js/systems/player.js` (where the player may stand).
- Change what an object does: `handlers` in `js/systems/interaction.js`.
- Change what is written next to `[E]`: `PROMPTS` in the same file.
- Change or reorder the objective text: `OBJECTIVES` in `js/systems/objectives.js`.
- Walls are thin slabs: use `wallSlab` / `studyWall` for walls, and hang anything on a wall at least 4.5 cm in front of the wall's centre line.
- Optional side objectives (one per extra room): `SIDE_OBJECTIVES` in the same file.
- Chase speed and stamina: `chaseUpdate` in `js/systems/chase.js` and `playerUpdate` in `js/systems/player.js`.

