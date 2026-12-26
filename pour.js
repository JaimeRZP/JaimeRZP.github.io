/* The glass is always there; the bottle slides in from the top, pours,
   leaves again, and the glass is emptied before the next round */
(() => {
    const BOTTLE_IN = 220;  // ms per row while the bottle comes down
    const BOTTLE_OUT = 90;  // ms per row while the bottle goes back up
    const STREAM = 120;     // ms per row for the stream to start or stop
    const FILL = 700;       // ms per level while the glass fills
    const HOLD = 3000;      // ms the full picture stays put
    const REST = 2000;      // ms the full glass stands alone
    const DRAIN = 250;      // ms per level while the glass empties
    const EMPTY = 800;      // ms the empty glass waits for the bottle

    // Which rows of the picture belong to what (first row is 0)
    const BOTTLE_ROWS = 17;            // rows 0-16
    const STREAM_ROWS = 3;             // rows 17-19
    const LIQUID = [25, 24, 23, 22];   // rows inside the glass, bottom to top

    const pre = document.querySelector(".ascii-pour pre");
    if (!pre || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lines = pre.textContent.split("\n");
    const width = Math.max(...lines.map(line => line.length));
    const art = lines.map(line => line.padEnd(width)); // the box never changes size
    const blank = " ".repeat(width);

    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

    // Replace what is between the two walls of the glass
    function inside(row, fill) {
        return art[row].replace(/\\(.*)\//, (_, inner) => "\\" + fill(inner.length) + "/");
    }

    // bottle: rows visible; stream: visible rows [from, to); level: 0 (empty) to 4 (full)
    function draw(bottle, [from, to], level) {
        const out = [...art];
        for (let r = 0; r < BOTTLE_ROWS; r++) {
            out[r] = r < bottle ? art[r + BOTTLE_ROWS - bottle] : blank;
        }
        for (let r = 0; r < STREAM_ROWS; r++) {
            if (r < from || r >= to) out[BOTTLE_ROWS + r] = blank;
        }
        LIQUID.forEach((row, i) => {
            if (i >= level) out[row] = inside(row, n => " ".repeat(n));
            else if (i === level - 1 && level < LIQUID.length) {
                out[row] = inside(row, n => " " + "_".repeat(n - 2) + " "); // surface
            }
        });
        pre.textContent = out.join("\n");
    }

    async function play() {
        const none = [0, 0];
        const full = LIQUID.length;
        while (true) {
            draw(0, none, 0);
            await wait(EMPTY);
            for (let b = 1; b <= BOTTLE_ROWS; b++) {
                draw(b, none, 0);
                await wait(BOTTLE_IN);
            }
            for (let s = 1; s <= STREAM_ROWS; s++) {
                draw(BOTTLE_ROWS, [0, s], 0);
                await wait(STREAM);
            }
            for (let l = 1; l <= full; l++) {
                draw(BOTTLE_ROWS, [0, STREAM_ROWS], l);
                await wait(l < full ? FILL : HOLD);
            }
            for (let s = 1; s <= STREAM_ROWS; s++) {
                draw(BOTTLE_ROWS, [s, STREAM_ROWS], full);
                await wait(STREAM);
            }
            for (let b = BOTTLE_ROWS - 1; b >= 0; b--) {
                draw(b, none, full);
                await wait(BOTTLE_OUT);
            }
            await wait(REST);
            for (let l = full - 1; l > 0; l--) {
                draw(0, none, l);
                await wait(DRAIN);
            }
        }
    }

    play();
})();
