// Deliver one synthetic update through grammY, without connecting to Telegram.
import { Context } from 'grammy'
import { fractals } from './commands.mjs'

const text = process.argv[2] ?? '/fractal'
const length = text.split(' ')[0].length
const chat = { id: 101, type: 'private', first_name: 'Ada' }
const message = {
    message_id: 1,
    date: 0,
    chat,
    from: { id: 101, is_bot: false, first_name: 'Ada' },
    text,
    entities: [{ type: 'bot_command', offset: 0, length }],
}
const api = {
    sendMessage(id, message) {
        console.log(`Chat ${id}: ${message}`)
    },
    sendDocument(id, file) {
        console.log(`Chat ${id}: would send ${file.filename}`)
    },
}
const me = { id: 7, is_bot: true, first_name: 'Renderer' }
const ctx = new Context({ update_id: 1, message }, api, me)

await fractals.middleware()(ctx, async () => console.log('Try /fractal.'))
