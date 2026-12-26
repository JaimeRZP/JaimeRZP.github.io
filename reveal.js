/* Reveal ASCII art one character at a time in random order,
   hold it, blip, vanish, and start again */
(() => {
    const DURATION = 2500; // ms until the full picture is visible
    const HOLD = 6000;     // ms the full picture stays put
    const BLANK = 800;     // ms of empty box before playing again
    // Blip: [opacity, ms] steps played just before the picture vanishes
    const BLIP = [[0.2, 80], [1, 250], [0.2, 80], [1, 120]];

    const pre = document.querySelector(".ascii-reveal pre");
    if (!pre || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = [...pre.textContent];
    // Blanks that keep the newlines, so the box never changes size
    const blank = target.map(ch => (ch.trim() ? " " : ch));
    const order = [...target.keys()].filter(i => target[i].trim());

    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

    // Fisher-Yates
    function shuffle(a) {
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
    }

    function reveal() {
        shuffle(order);
        const shown = [...blank];
        let revealed = 0;
        let start = null;

        return new Promise(resolve => {
            function frame(now) {
                if (start === null) start = now;
                const goal = Math.min(order.length, Math.floor(((now - start) / DURATION) * order.length));
                if (goal > revealed) {
                    while (revealed < goal) {
                        shown[order[revealed]] = target[order[revealed]];
                        revealed++;
                    }
                    pre.textContent = shown.join("");
                }
                if (revealed < order.length) requestAnimationFrame(frame);
                else resolve();
            }
            requestAnimationFrame(frame);
        });
    }

    async function play() {
        pre.textContent = blank.join("");
        while (true) {
            await reveal();
            await wait(HOLD);
            for (const [opacity, ms] of BLIP) {
                pre.style.opacity = opacity;
                await wait(ms);
            }
            pre.textContent = blank.join("");
            await wait(BLANK);
        }
    }

    play();
})();
