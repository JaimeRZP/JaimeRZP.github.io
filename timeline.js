/* Student timeline, built from the list in students.html:
   add a student to the list and the chart updates itself.
   The list stays in the page for screen readers and as a fallback without JavaScript */
(() => {
    const box = document.querySelector(".timeline");
    const items = document.querySelectorAll(".timeline-data li");
    if (!box || !items.length) return;

    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const LEVELS = {
        "internship-student": "Internship",
        "bsc-student": "BSc",
        "msci-student": "MSc",
        "phd-student": "PhD",
    };
    const today = new Date();
    const thisMonth = today.getFullYear() * 12 + today.getMonth();

    // "Sept 2025" -> months since year 0; the year may come from the other end of the range
    function toMonth(text, fallbackYear) {
        if (/current/i.test(text)) return thisMonth;
        const month = MONTHS.findIndex(m => text.trim().toLowerCase().startsWith(m.toLowerCase()));
        const year = (text.match(/\d{4}/) || [fallbackYear])[0];
        return month < 0 || !year ? NaN : Number(year) * 12 + month;
    }

    // One row per person, one block per project
    const people = new Map();
    const blocks = [];
    for (const li of items) {
        const span = li.querySelector("span");
        const match = li.textContent.match(/\(([^)]*)\)\s*:\s*([\s\S]*)/);
        if (!span || !match) continue;
        const name = span.textContent.trim();
        const dates = match[1].trim();
        const [from, to = from] = dates.split("-");
        const start = toMonth(from, to.match(/\d{4}/));
        const end = toMonth(to);
        if (!(end >= start)) {
            console.warn("timeline.js: could not read the dates of", name, dates);
            continue;
        }
        const block = {
            name, dates, start, end,
            level: Object.keys(LEVELS).find(c => span.classList.contains(c)),
            current: /current/i.test(to),
            project: match[2].trim().replace(/\s+/g, " "),
        };
        blocks.push(block);
        people.set(name, [...(people.get(name) || []), block]);
    }
    if (!blocks.length) return;

    const first = Math.min(...blocks.map(b => b.start));
    const last = Math.max(...blocks.map(b => b.end)) + 1; // end months are inclusive
    const percent = month => ((month - first) / (last - first)) * 100 + "%";

    function add(parent, tag, className, text) {
        const node = document.createElement(tag);
        node.className = className;
        if (text) node.textContent = text;
        parent.append(node);
        return node;
    }

    /* ---------- legend ---------- */
    const legend = add(box, "div", "timeline-legend");
    for (const [level, label] of Object.entries(LEVELS)) {
        if (!blocks.some(b => b.level === level)) continue;
        const entry = add(legend, "span", "timeline-key");
        add(entry, "span", "timeline-swatch " + level);
        entry.append(label);
    }

    /* ---------- rows ---------- */
    const chart = add(box, "div", "timeline-chart");
    const ticks = [];
    for (let m = Math.ceil(first / 6) * 6; m < last; m += 6) ticks.push(m); // January and July

    function track(row) {
        const node = add(row, "div", "timeline-track");
        for (const m of ticks) add(node, "span", "timeline-grid").style.left = percent(m);
        return node;
    }

    const tip = document.createElement("div");
    tip.className = "timeline-tip";
    tip.hidden = true;

    function showTip(node, block) {
        tip.replaceChildren();
        add(tip, "b", "", block.name);
        add(tip, "div", "", LEVELS[block.level] + ", " + block.dates);
        add(tip, "div", "", block.project);
        tip.hidden = false;
        const outer = box.getBoundingClientRect();
        const inner = node.getBoundingClientRect();
        const left = inner.left - outer.left + inner.width / 2 - tip.offsetWidth / 2;
        tip.style.left = Math.max(5, Math.min(left, outer.width - tip.offsetWidth - 5)) + "px";
        tip.style.top = inner.bottom - outer.top + 6 + "px";
    }

    for (const [name, projects] of people) {
        const row = add(chart, "div", "timeline-row");
        add(row, "div", "timeline-name", name);
        const line = track(row);
        for (const block of projects) {
            const node = add(line, "div", "timeline-block " + block.level + (block.current ? " timeline-current" : ""));
            node.style.left = percent(block.start);
            node.style.width = ((block.end + 1 - block.start) / (last - first)) * 100 + "%";
            node.tabIndex = 0;
            node.setAttribute("role", "img");
            node.setAttribute("aria-label", `${name}, ${LEVELS[block.level]}, ${block.dates}: ${block.project}`);
            for (const type of ["mouseenter", "focus"]) node.addEventListener(type, () => showTip(node, block));
            for (const type of ["mouseleave", "blur"]) node.addEventListener(type, () => { tip.hidden = true; });
        }
    }

    /* ---------- time axis ---------- */
    const axis = add(chart, "div", "timeline-row timeline-axis");
    add(axis, "div", "timeline-name");
    const labels = add(axis, "div", "timeline-track");
    for (const m of ticks) {
        add(labels, "span", "timeline-tick", MONTHS[m % 12] + " " + Math.floor(m / 12)).style.left = percent(m);
    }

    box.append(tip);
    box.classList.add("timeline-ready"); // hides the list
})();
