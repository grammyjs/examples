import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { Composer, InputFile } from 'grammy'
import { requestJob } from './first-job/client.mjs'

const run = promisify(execFile)
const worker = fileURLToPath(new URL('./first-job/worker.mjs', import.meta.url))

export const fractals = new Composer()

fractals.command('fractal', async ctx => {
    if (ctx.chat.type !== 'private' || ctx.from?.id !== ctx.chat.id) return
    const view = ctx.match.trim() || 'whole'
    if (view !== 'whole' && view !== 'zoom') {
        return ctx.reply('Try /fractal or /fractal zoom.')
    }

    // The same command after a restart finds the same request. Never accept
    // a job ID from the message or send the user's message to the renderer.
    const id = `fractal-${ctx.me.id}-${ctx.from.id}-${view}`
    const input = Buffer.from(JSON.stringify(view))
    // Wait only for SQLite to save or find the request. Only `npm run work`
    // in the other terminal can call render(). It needn't even be running.
    const saved = await requestJob(id, input)
    if (!saved.ok) return ctx.reply('Could not confirm the request. Try again.')
    if (saved.receipt.status === 'pending') {
        return ctx.reply(`Queued. Repeat /fractal ${view} later for the file.`)
    }

    // A later command found a finished image.
    const svg = await readSavedImage(id)
    if (!svg) return ctx.reply('Could not read the image. Try again later.')
    return ctx.replyWithDocument(new InputFile(svg, `${view}.svg`))
})

// The CLI's `result` command reads an existing row in read-only mode.
// It never picks up a pending job or waits for the renderer to finish.
async function readSavedImage(id) {
    try {
        const args = [worker, 'result', id]
        const { stdout } = await run(process.execPath, args, {
            env: {},
            timeout: 5000,
        })
        return Buffer.from(JSON.parse(stdout))
    } catch {
        return null
    }
}
