/* Question catalog: all questions with search, filters and solutions. The exam draws from the same list. */

import { start, t, tx, h, icon, loadQuestions } from "./app.js";
import { neededCount } from "./quiz.js";

start("catalog", async course => {
    const perLesson = await Promise.all(course.lessons.map(lesson => loadQuestions(lesson, true)));
    const all = perLesson.flat().map((q, i) => ({ q, number: i + 1, lesson: course.lessons.find(l => l.id === q.topic), opened: false, solved: false }));
    const chapterOf = lesson => course.chapters.find(c => c.lessons.includes(lesson.id));
    const filter = { text: "", topic: "", level: "" };

    const clean = text => text.toLowerCase().replace(/[„“"”]/g, "").trim();

    function matches({ q, number, lesson }) {
        const [kind, id] = filter.topic.split("-");
        if (kind === "chapter" && chapterOf(lesson).id !== Number(id)) return false;
        if (kind === "video" && lesson.id !== Number(id)) return false;
        if (filter.level === "hard" && q.level !== "hard") return false;
        const wanted = clean(filter.text);
        if (/^#?\d+$/.test(wanted)) return number === Number(wanted.replace("#", ""));
        const text = clean([tx(q.question), ...q.options.map(tx)].join(" "));
        return wanted.split(/\s+/).every(word => text.includes(word));
    }

    /* Answers, and after a click the solution */

    function answers(item) {
        const { q } = item;
        const solutionButton = h("button", {
            class: "button secondary", type: "button", "aria-expanded": String(item.solved),
            onclick: () => {
                item.solved = !item.solved;
                const box = solutionButton.closest(".catalog-body");
                box.replaceWith(answers(item));
                document.getElementById(`question-${item.number}`).querySelector(".actions button").focus();
            }
        }, item.solved ? t("hideSolution") : t("showSolution"));

        return h("div", { class: "catalog-body" },
            h("ol", { class: "options" }, q.options.map(option => h("li", { class: `option locked${item.solved && option.correct ? " correct" : ""}` },
                h("span", { class: "letter" }, `${option.id}.`),
                h("span", { class: "option-body" },
                    h("span", { class: "option-text" }, tx(option)),
                    item.solved && option.correct && h("span", { class: "option-state" }, icon("check"), t("correctAnswer")),
                    item.solved && h("span", { class: "why" }, tx(option.explanation)))))),
            h("div", { class: "actions" }, solutionButton,
                h("a", { href: `learning.html?video=${item.lesson.id}` }, t("toVideo", { n: item.lesson.id }))));
    }

    function row(item) {
        const { q, number, lesson } = item;
        const count = neededCount(q);
        const details = h("details", { open: item.opened },
            h("summary", {},
                h("span", { class: "number" }, String(number)),
                h("span", { class: "catalog-question" },
                    h("strong", {}, tx(q.question)),
                    h("span", { class: "muted fine" }, `${t("video")} ${lesson.id}: ${tx(lesson.title)} · ${count === 1 ? t("oneCorrect") : t("manyCorrect", { n: count })}`),
                    q.level === "hard" && h("span", { class: "level" }, t("hard"))),
                icon("down")));
        if (item.opened) details.append(answers(item));
        details.addEventListener("toggle", () => {
            item.opened = details.open;
            if (details.open && !details.querySelector(".catalog-body")) details.append(answers(item));
        });
        return h("li", { id: `question-${number}` }, details);
    }

    return () => {
        const rows = all.map(item => ({ item, node: row(item) }));
        const status = h("p", { class: "muted", role: "status" });
        const nothing = h("p", { class: "panel" }, t("noQuestions"));

        const update = () => {
            let shown = 0;
            for (const { item, node } of rows) {
                node.hidden = !matches(item);
                if (!node.hidden) shown++;
            }
            status.textContent = t("shownOf", { a: shown, b: all.length });
            nothing.hidden = shown > 0;
        };

        const size = test => all.filter(test).length;
        const option = (value, text) => h("option", { value, selected: filter.topic === value }, text);
        const search = h("input", { type: "search", id: "catalog-search", value: filter.text, placeholder: t("searchHint"), autocomplete: "off", oninput: () => { filter.text = search.value; update(); } });
        const topic = h("select", { id: "catalog-topic", onchange: () => { filter.topic = topic.value; update(); } },
            option("", `${t("allChapters")} (${all.length})`),
            course.chapters.filter(c => c.lessons.length).map(c => h("optgroup", { label: `${t("chapter")} ${c.id}: ${tx(c.title)}` },
                option(`chapter-${c.id}`, `${t("wholeChapter", { n: c.id })} (${size(x => chapterOf(x.lesson) === c)})`),
                c.lessons.map(id => {
                    const lesson = course.lessons.find(l => l.id === id);
                    return option(`video-${id}`, `${t("video")} ${id}: ${tx(lesson.title)} (${size(x => x.lesson === lesson)})`);
                }))));
        const level = h("select", { id: "catalog-level", onchange: () => { filter.level = level.value; update(); } },
            h("option", { value: "" }, `${t("allLevels")} (${all.length})`),
            h("option", { value: "hard", selected: filter.level === "hard" }, `${t("onlyHard")} (${size(x => x.q.level === "hard")})`));
        update();

        return [
            h("h1", { class: "page-title" }, t("catalogTitle")),
            h("p", { class: "lead" }, t("catalogText", { n: all.length })),
            h("div", { class: "catalog-filters", role: "search" },
                h("label", { for: "catalog-search" }, t("search"), search),
                h("label", { for: "catalog-topic" }, t("topic"), topic),
                h("label", { for: "catalog-level" }, t("level"), level)),
            status, nothing,
            h("ul", { class: "catalog" }, rows.map(r => r.node))
        ];
    };
});
