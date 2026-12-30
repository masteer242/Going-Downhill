# Going Downhill

A 3D skiing game with an open-world resort and online play.

## Putting it online (GitHub and Cloudflare)
1. Make a new GitHub repository and upload **everything in this folder**, keeping `public` and `fonts` as folders.
2. In Cloudflare: Workers & Pages, Create, import the repository.
3. Leave the build command empty. The deploy command is `npx wrangler deploy`.
4. Open the site, choose "Play with friends", start a group and send the invite link.

If the Cloudflare project has a different name, change `name` in `wrangler.toml` to match it.

## What is what
- `worker.js`: room server. One room per five-letter code, eight players at most, nothing is stored
- `public/hub.js`: the resort, shops, chairlift and map
- `public/net.js`: online play
- `public/world.js`, `skier.js`, `game.js`: mountains, characters, rules
- `public/fx.js`, `audio.js`: graphics and sound engines
