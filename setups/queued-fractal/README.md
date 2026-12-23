## Queue a file from a command

Send `/fractal` in a private chat to queue a Mandelbrot image. A separate
process renders the SVG. Send the same command again to receive the file
with [`replyWithDocument`](https://grammy.dev/guide/files), even if the
bot restarted in between.

### Where this works

Run the bot and worker on the same laptop or VPS with a persistent local
disk. Both processes need the same SQLite file. This example uses long
polling and won't work on a serverless host with temporary or read-only
storage.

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

Leave the worker stopped. Send `/fractal` in a private chat. You'll get
`Queued` as soon as SQLite saves the request. Send `/start` to see the bot
answer while the image is still pending. Repeating `/fractal` leaves
one pending job.

### Render the file

Open a second terminal in the same directory. The worker needs no bot token.

```sh
npm run work
```

Only this command runs `render()`. Once it prints `succeeded` and exits,
send `/fractal` again. The bot finds the completed request and uses
`worker.mjs result` to read the saved SVG from SQLite. It sends
`whole.svg` without starting another render.

To try another view, send `/fractal zoom`, run the worker again and
repeat `/fractal zoom` to receive `zoom.svg`.

Each `npm run work` picks up one pending job and exits. It prints `idle`
when the queue is empty. If rendering stops early, rerun the worker.
The bot, sender and view identify the job. Repeating a completed command
can send the same file again.

Keep `first-job/` private on persistent storage shared by the bot and worker.
It contains IDs and results. This example is for a small private bot. For
a public bot, limit access and request rates, automate pickup and plan
how long to retain jobs.
