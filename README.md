# Borrowed Moon · 借月

A cat needs to get home before dawn. Lend her the moon for nine crossings over a Taiwanese harbor.

天快亮了，借一輪月亮，陪貓咪越過港邊的屋頂，回到亮著燈的窗前。

## Play

Open `index.html` with its adjacent files, or run `node build.cjs` and open the resulting `Borrowed-Moon.html`. Both editions run locally without installation, a network connection or a server.

Drag the moon sideways to bring a fish into reach. Tap the glowing fish to jump on, then move the moon to ride it. Wake every fish before jumping to the window. Each fish swims away when you leave. The stars are optional.

左右拖曳月亮，讓魚靠近。點選發光的魚跳上魚背，再移動月亮前進。離開魚背後，牠就會游走。喚醒所有的魚，再跳到窗邊。每關都藏著一顆星，不摘星也能過關。

| Action | Keyboard |
| --- | --- |
| Move the moon | Left and right arrows or A and D |
| Move to either end | Home or End |
| Choose among lit fish | Up and down arrows |
| Jump or continue | Space or Enter |
| Undo a jump | Z |
| Hint | H |
| Restart the current crossing | R |
| Pause or return | Esc |
| Mute or unmute | M |

Use the language switch for English or Traditional Chinese. The pause menu also has volume controls. Movement effects follow the system reduced motion preference at startup. Completed crossings, stars, language and volume use local browser storage when available. Opening the game on a different site, browser or file path may start a separate save.

## Source and checks

- `src/crossings.js` holds the puzzle layouts, jump geometry, hint search and story.
- `src/play.js`, `src/main.js` and `src/interface.js` handle state, input and bilingual controls.
- `src/art.js`, `src/cat.js` and `src/roofs.js` draw and animate the foreground. The five WebP illustrations are original generated artwork made for this game. The cat, fish and interactive moon in play are animated in Canvas 2D.
- `src/foley.js` creates the harbor ambience and action sounds in Web Audio. The game uses system fonts and has no third-party runtime dependencies.
- Run `node --test` for route, geometry, recovery and save tests. Run `node build.cjs [output-path]` to build the offline file. The repository edition uses relative paths so it can move to a new directory.

The nine routes and star pickups were checked through the ending. The offline build was exercised in a local Canvas harness with simulated pointer and keyboard events, language changes and multiple aspect ratios. Live browser behavior and physical phone input remain for device review. No deployment configuration is included.

Built for Jolly Chubby Studio. Project baseline [AICP 3.2.0 and UGDS 2.3.0](https://github.com/jaychtw/development-standards/tree/9de719466e968fb107dbbf317c667bd5e7a3f210).
