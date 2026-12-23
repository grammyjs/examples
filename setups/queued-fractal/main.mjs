import { Bot } from 'grammy'
import { fractals } from './commands.mjs'

const token = process.env.BOT_TOKEN
if (!token) {
    console.error('Set BOT_TOKEN before running npm start.')
    process.exit(1)
}

const bot = new Bot(token)
bot.chatType('private').command('start', ctx =>
    ctx.reply('Send /fractal or /fractal zoom to request an image.')
)
bot.use(fractals)
bot.catch(() => console.error('Could not process an update.'))

function pollingFailed() {
    console.error('Polling failed. Check BOT_TOKEN and your connection.')
    process.exitCode = 1
}

function onStart() {
    const stop = () => bot.stop().catch(pollingFailed)
    process.once('SIGINT', stop)
    process.once('SIGTERM', stop)
    console.log('Ready. Send /fractal in a private chat.')
}

await bot.start({ onStart }).catch(pollingFailed)
