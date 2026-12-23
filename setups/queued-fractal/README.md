## Queue a file from a command

Send `/fractal` in a private chat to queue a Mandelbrot image. A separate
process renders the SVG. Send the same command again to receive the file
with [`replyWithDocument`](https://grammy.dev/guide/files), even if the
bot restarted in between.

### Start the bot

Use Node 24.20 or newer on the 24.x line and npm 11. From this directory
in a fresh checkout, install the dependencies and generate the local
SQLite worker once. Skip the root install.

```sh
npm install --ignore-scripts --include=dev
npm run setup
```

The setup uses `@primitivesystemsdev/first-worker` to create `first-job/`
for `render.mjs#render`. Keep `render.mjs` unchanged while using this queue.

Use a dedicated bot from [@BotFather](https://t.me/BotFather). This example
uses long polling, which removes any existing webhook. Set `BOT_TOKEN` in
your shell to your bot’s token, keep it private and run

```sh
npm start
```

Open a private chat with your bot and send `/fractal`. Wait for the
`Queued` reply. Repeating the command leaves one pending job.

### Render the file

Open a second terminal in the same directory. The worker needs no bot token.

```sh
npm run work
```

Once the worker prints `succeeded`, send `/fractal` again to receive
`whole.svg`. To try another view, send `/fractal zoom`, run the worker
again and repeat `/fractal zoom` to receive `zoom.svg`.

Each `npm run work` picks up one pending job and exits. It prints `idle`
when the queue is empty. If rendering stops early, rerun the worker.
The bot, sender and view identify the job. Repeating a completed command
can send the same file again.

Keep `first-job/` private on persistent storage shared by the bot and worker.
It contains IDs and results. This example is for a small private bot. For
a public bot, limit access and request rates, automate pickup and plan
how long to retain jobs.
