## Queue a file from a command

A private `/fractal` command saves a job in SQLite. A separate process draws
the Mandelbrot set. Repeat the command in the same chat to get the
finished SVG with [`replyWithDocument`](https://grammy.dev/guide/files).
The bot can restart between those two messages.

### Try it offline

Use Node 24.20+ on the 24.x line and npm 11. Run these commands in this
directory, in a fresh copy without `first-job/`. Skip the root install.

```sh
npm install --ignore-scripts --include=dev
npm run setup
node try.mjs
```

`setup` uses `@primitivesystemsdev/first-worker` to generate a local worker
for `render.mjs#render`. Check that binding in `first-job/job.json`.
`try.mjs` feeds a synthetic message to the same grammY middleware and prints
what it would send. No bot token or Telegram connection is needed.

You should see `Queued`. Running `node try.mjs` again leaves one pending job.
From another terminal in this directory, run the worker once.

```sh
npm run work
node try.mjs
npm run work
```

Expect `succeeded`, then `would send whole.svg`, then `idle`. Try
`node try.mjs '/fractal zoom'` for a second view. Each `npm run work` takes
one pending job. If the process stops early, run it again. Rendering is
safe to repeat. Keep `render.mjs` unchanged while using this queue.

To see the first image locally, save the result from the synthetic chat.
This command leaves any existing `whole.svg` untouched.

```sh
node first-job/worker.mjs result fractal-7-101-whole | node -e '
  const fs = require("node:fs")
  const svg = JSON.parse(fs.readFileSync(0, "utf8"))
  fs.writeFileSync("whole.svg", svg, { flag: "wx" })
'
```

### Use it in your bot

Make a new `fractal/` directory in your bot package. Copy only `commands.mjs`,
`render.mjs` and `.gitignore` into it. Use the bot's own installation of
grammY. Its uploader checks that `InputFile` comes from the same copy.

From `fractal/`, generate a fresh queue for the bot and check
`first-job/job.json` as before.

```sh
npx --workspaces=false --ignore-scripts --yes \
  @primitivesystemsdev/first-worker@0.3.0 --init --from ./render.mjs#render
```

In the bot entry point at the package root, register the composer before
starting the bot.

```js
import { fractals } from './fractal/commands.mjs'

bot.use(fractals)
```

Send `/fractal` privately, run `node fractal/first-job/worker.mjs work-next`
from the package root and repeat the command in chat. The handler builds a
key from the bot, sender and view. Only the view goes to the renderer.
A repeated command can send the same file again.

The bot and worker need the same persistent directory. Keep `first-job/`
private because its database retains IDs and results. This example is for
a small private bot. For a public bot, limit access and request rates,
arrange regular pickup and plan data retention.
