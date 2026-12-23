// Draw the Mandelbrot set as horizontal strokes. This runs in the worker.
// Two fixed views bound both the computation and the size of the SVG.
export function render(view) {
    const [cx, cy, step] =
        view === 'zoom' ? [-0.745, 0.113, 0.00015] : [-0.5, 0, 0.013]
    const strokes = []

    for (let row = 0; row < 160; row++) {
        const b = cy + (80 - row) * step
        let start = 0
        for (let col = 0; col < 240; col++) {
            const a = cx + (col - 120) * step
            let x = 0
            let y = 0
            for (let i = 0; i < 2048 && x * x + y * y <= 4; i++) {
                const next = x * x - y * y + a
                y = 2 * x * y + b
                x = next
            }
            if (x * x + y * y > 4) {
                if (col > start) strokes.push(`M${start} ${row}h${col - start}`)
                start = col + 1
            }
        }
        if (start < 240) strokes.push(`M${start} ${row}h${240 - start}`)
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
<rect width="240" height="160" fill="white"/>
<path stroke="#173562" transform="translate(0 .5)" d="${strokes.join('')}"/>
</svg>`
}
