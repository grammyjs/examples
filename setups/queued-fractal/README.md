## Queue a file from a command

Send `/fractal` in a private chat to queue a Mandelbrot image. A separate
process renders the SVG. Send the same command again to receive the file
with [`replyWithDocument`](https://grammy.dev/guide/files), even if the
bot restarted in between.

### Set up once

Use macOS or Linux, Node 24.20 or newer on the 24.x line and npm 11.
The bot and worker share one SQLite file on persistent local disk. This
example needs two long-running processes on the same machine. It won't work
in a serverless function with temporary storage.

From this directory in a fresh checkout, run

```sh
npm install --ignore-scripts --include=dev
npm run setup
```

The setup uses `@primitivesystemsdev/first-worker` to create `first-job/`
for `render.mjs#render`. Keep `render.mjs` unchanged while using this queue.

### Run the bot and worker

Start the worker once in this directory and leave it running. It needs no
bot token.

```sh
npm run work
```

In another terminal in the same directory, set `BOT_TOKEN` for a dedicated
bot from [@BotFather](https://t.me/BotFather). Keep it private. Long polling
removes any existing webhook. Start the bot.

```sh
npm start
```

Send `/fractal`. The handler waits for SQLite to save the request and replies
`Queued`. Try `/start` while you wait. The worker checks the queue on its own,
renders one image at a time and stays running between jobs. When idle it can
wait up to ten seconds before checking again.

After the worker prints `Completed 1.`, repeat `/fractal` to get `whole.svg`.
Try `/fractal zoom` for a second view. The same worker picks it up. Repeat
`/fractal zoom` when it's ready to get `zoom.svg`.

### Keep both running on a VPS

Have your process manager start and supervise two services at boot. Give
both the same working directory and access to the same private queue.
Run these commands directly so Node receives the stop signals.

- `node main.mjs` runs the bot. Give only this service `BOT_TOKEN`.
- `node first-job/worker.mjs serve` runs the worker. It picks up new requests
  automatically, even after you disconnect from SSH.

SIGTERM stops long polling in the bot and stops new pickups in the worker.
Give the worker loop more than 30 seconds to shut down so a running job
can finish within its default limit. Pending work survives a restart.
If a render fails, check `node first-job/worker.mjs pending` before
restarting the worker.

Keep `first-job/` private and persistent across restarts. It contains IDs
and results. The bot, sender and view identify a request. Repeating a
completed command sends the saved file again without another render.
For a public bot, limit access and request rates and plan how long to
retain jobs.
