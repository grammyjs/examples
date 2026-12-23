import { Composer, InputFile } from 'grammy'
import { readJobResult, requestJob } from './first-job/client.mjs'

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
    // Wait only for SQLite to save or find the request. The worker polls
    // the queue independently and calls render() in a separate process.
    const saved = await requestJob(id, input)
    if (!saved.ok) return ctx.reply('Could not confirm the request. Try again.')
    if (saved.receipt.status === 'pending') {
        return ctx.reply(`Queued. Repeat /fractal ${view} later for the file.`)
    }

    const result = await readJobResult(saved.receipt)
    if (!result.ok || typeof result.value !== 'string') {
        return ctx.reply('Could not read the image. Try again later.')
    }
    const svg = Buffer.from(result.value)
    return ctx.replyWithDocument(new InputFile(svg, `${view}.svg`))
})
