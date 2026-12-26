/* Twinkling stars around the telescope.
   Every "." and "*" in the picture is a star; everything else stays still */
(() => {
    const TICK = 150;               // ms between updates
    const PERIOD = [2500, 7000];    // ms for a star to fade and return (shortest, longest)
    const FAINT = [" ", ".", "."];      // what a "." goes through, dimmest to brightest
    const BRIGHT = [".", "+", "*", "*"]; // what a "*" goes through

    const pre = document.querySelector(".ascii-stars pre");
    if (!pre || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const picture = [...pre.textContent];
    const stars = [];
    picture.forEach((ch, i) => {
        if (ch !== "." && ch !== "*") return;
        stars.push({
            i,
            looks: ch === "*" ? BRIGHT : FAINT,
            period: PERIOD[0] + Math.random() * (PERIOD[1] - PERIOD[0]),
            phase: Math.random() * 2 * Math.PI,
        });
    });

    setInterval(() => {
        const now = performance.now();
        for (const { i, looks, period, phase } of stars) {
            const brightness = (1 + Math.sin(phase + (2 * Math.PI * now) / period)) / 2; // 0 to 1
            picture[i] = looks[Math.min(looks.length - 1, Math.floor(brightness * looks.length))];
        }
        pre.textContent = picture.join("");
    }, TICK);
})();
