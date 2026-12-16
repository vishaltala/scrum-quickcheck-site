/* Exam mode: timed test with questions from all topics, evaluated after submission */

import { start, t, tx, h, icon, store, shuffle, optionOrder, isCorrect, getLang, loadQuestions } from "./app.js";
import { optionList, toggleAnswer, answerHint, neededCount } from "./quiz.js";

const RUN_KEY = "sqc-exam-run";
const LAST_KEY = "sqc-exam-last";
const HISTORY_KEY = "sqc-exam-history";

start("exam", async course => {
    const { passPercent } = course.exam;

/* Every mode gives the same time per question as the full exam: 60 min / 80 = 45 seconds */
const examModes = [10, 20, 40, course.exam.questions].map(questions => ({
    questions,
    minutes: questions * course.exam.minutes / course.exam.questions
}));
const minutesText = m => Number.isInteger(m) ? String(m) : `${Math.floor(m)}:${String(Math.round(m % 1 * 60)).padStart(2, "0")}`;   // 7.5 -> 7:30

let selectedMode = examModes[3];
let total = selectedMode.questions;
let minutes = selectedMode.minutes;
    const perTopic = await Promise.all(course.lessons.map(lesson => loadQuestions(lesson, true)));
    const pool = new Map(perTopic.flat().map(q => [q.id, q]));
    const main = h("div", { class: "exam" });

    const valid = run => run && run.items?.every(i => pool.has(i.id));
    let run = store.get(RUN_KEY, null);
    if (!valid(run)) run = null;
    let last = null;          // result that is being shown
    let onlyWrong = true;
    let timer = null;
    let timedOut = false;

    const save = () => store.set(RUN_KEY, run);
    const secondsLeft = () => Math.max(0, Math.ceil((run.endAt - Date.now()) / 1000));
    const isAnswered = item => {
    const q = pool.get(item.id);
    return q.type === "multiple_choice"
        ? item.chosen.length === neededCount(q)
        : item.chosen.length === 1;
};

    /* item.draft is the current selection, item.chosen the saved answer that counts.
       A draft is saved only if it is complete, otherwise the question stays as it was. */
    const draftComplete = item => !!item.draft && isAnswered({ ...item, chosen: item.draft });
    const settle = item => {
        if (draftComplete(item)) item.chosen = item.draft;
        delete item.draft;
    };

    /* Same number of questions from every topic, in random order */

    function drawQuestions() {
        const piles = shuffle(perTopic.map(shuffle));   // random video order, so short exams cover all chapters
        const picked = [];
        while (picked.length < total && piles.some(p => p.length)) {
            for (const pile of piles) if (pile.length && picked.length < total) picked.push(pile.pop());
        }
        return shuffle(picked);
    }

    function begin() {
        run = { at: 0, endAt: Date.now() + minutes * 60000, items: drawQuestions().map(q => ({ id: q.id, order: optionOrder(q), chosen: [], flagged: false })) };
        last = null;
        timedOut = false;
        save();
        draw(true);
    }

    function finish(auto = false) {
        run.items.forEach(settle);
        const right = run.items.filter(i => isCorrect(pool.get(i.id), i.chosen)).length;
        last = { date: Date.now(), right, total: run.items.length, items: run.items };
        timedOut = auto;
        onlyWrong = true;
        store.set(LAST_KEY, last);
        store.set(HISTORY_KEY, [{ date: last.date, right, total: last.total }, ...store.get(HISTORY_KEY, [])].slice(0, 5));
        store.remove(RUN_KEY);
        run = null;
        draw(true);
    }

    const percentOf = r => r.right / r.total * 100;
    const hasPassed = r => percentOf(r) >= passPercent;

    /* Start page */

    function startView() {
        const past = store.get(HISTORY_KEY, []);
        const stored = store.get(LAST_KEY, null);
        const values = { n: total, m: minutesText(minutes), p: passPercent, x: Math.ceil(total * passPercent / 100) };
        return [
            h("h1", { class: "page-title", tabindex: "-1", "data-focus": true }, t("examTitle")),
            h("p", { class: "lead" }, t("examIntro")),
            h("section", { class: "panel exam-start" },
                h("h2", {},
    getLang() === "de"
        ? "Prüfungsmodus auswählen"
        : "Select exam mode"
),

h("div", {
    class: "actions",
    style: "margin-bottom: 24px;"
},
    examModes.map(mode =>
        h("button", {
            type: "button",
            class: selectedMode === mode
                ? "button"
                : "button secondary",
            "aria-pressed": String(selectedMode === mode),
            onclick: () => {
                selectedMode = mode;
                total = mode.questions;
                minutes = mode.minutes;
                draw();
            }
        },
        `${mode.questions} ${getLang() === "de"
            ? "Fragen"
            : "questions"} · ${minutesText(mode.minutes)} min`)
    )
),
                h("h2", {}, t("examRules")),
                h("ul", {}, ["rule1", "rule2", "rule3", "rule4", "rule5"].map(r => h("li", {}, t(r, values)))),
                h("p", { class: "muted" }, t("examLanguageNote")),
                h("div", { class: "actions" }, h("button", { class: "button", type: "button", onclick: begin }, t("startExam")))),
            past.length > 0 && h("section", { class: "history" },
                h("h2", {}, t("history")),
                h("ul", {}, past.map(r => h("li", {},
                    h("span", {}, new Date(r.date).toLocaleString(getLang() === "de" ? "de-DE" : "en-GB", { dateStyle: "medium", timeStyle: "short" })),
                    h("span", {}, `${r.right} / ${r.total} (${Math.round(percentOf(r))} %)`),
                    h("strong", { class: hasPassed(r) ? "good" : "bad" }, hasPassed(r) ? t("passed") : t("failed"))))),
                valid(stored) && h("button", { class: "button secondary", type: "button", onclick: () => { last = stored; draw(true); } }, t("review")))
        ].filter(Boolean);
    }

    /* Running exam */

    function runView() {
        const item = run.items[run.at];
        const q = pool.get(item.id);
        const answeredCount = () => run.items.filter(isAnswered).length;

        const timeText = h("strong", { class: "time-left", role: "timer" });
        const warn = h("p", { class: "time-note", role: "status" });
        const counter = h("span", { class: "answered" });
        const grid = h("ol", { class: "question-grid" });

        const selection = () => item.draft ?? item.chosen;
        const ready = () => isAnswered({ ...item, chosen: selection() });
        const go = index => { settle(item); run.at = index; save(); draw(true); };
        const skip = () => { delete item.draft; go(run.at + 1); };
        const nextButton = h("button", { class: "button", type: "button", disabled: !ready(), onclick: () => go(run.at + 1) }, t("nextShort"));

        const updateStatus = () => {
            counter.textContent = `${answeredCount()} / ${run.items.length} ${t("answered")}`;
            grid.replaceChildren(...run.items.map((x, i) => h("li", {}, h("button", {
                type: "button", class: `${isAnswered(x) ? "is-answered" : ""}${x.flagged ? " is-flagged" : ""}`,
                "aria-current": i === run.at ? "step" : null,
                "aria-label": `${t("question")} ${i + 1}, ${isAnswered(x) ? t("stateAnswered") : t("stateOpen")}${x.flagged ? `, ${t("stateFlagged")}` : ""}`,
                onclick: () => go(i)
            }, String(i + 1)))));
        };

        const tick = () => {
            const left = secondsLeft();
            timeText.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
            timeText.classList.toggle("low", left <= 300);
            const note = left <= 300 && left > 240 ? t("minutesLeft", { n: 5 }) : "";
            if (warn.textContent !== note) warn.textContent = note;
            if (left === 0) { document.querySelector("dialog[open]")?.close(); finish(true); }
        };

        const flagButton = h("button", {
            class: "toggle", type: "button", "aria-pressed": String(item.flagged),
            onclick: () => { item.flagged = !item.flagged; save(); flagButton.setAttribute("aria-pressed", String(item.flagged)); flagButton.lastChild.textContent = item.flagged ? t("flagged") : t("flag"); updateStatus(); }
        }, icon("flag"), h("span", {}, item.flagged ? t("flagged") : t("flag")));

        const openDialog = () => {
            if (draftComplete(item)) { settle(item); save(); updateStatus(); }
            const open = run.items.length - answeredCount();
            const dialog = h("dialog", { "aria-labelledby": "submit-title", onclose: () => dialog.remove() },
                h("h2", { id: "submit-title" }, t("submitTitle")),
                h("p", {}, open === 0 ? t("submitAll") : open === 1 ? t("submitOpen1") : t("submitOpen", { n: open })),
                h("div", { class: "actions" },
                    h("button", { class: "button", type: "button", onclick: () => { dialog.close(); finish(); } }, t("submitYes")),
                    h("button", { class: "button secondary", type: "button", onclick: () => dialog.close() }, t("submitNo"))));
            main.append(dialog);
            dialog.showModal();
        };

        clearInterval(timer);
        timer = setInterval(() => run && tick(), 500);
        updateStatus();
        tick();
        if (!run) return null;

        return [
            h("h1", { class: "visually-hidden" }, t("examTitle")),
            h("div", { class: "exam-bar" },
                h("span", { class: "time" }, h("span", {}, t("timeLeft")), timeText), counter,
                h("button", { class: "button", type: "button", onclick: openDialog }, t("submit"))),
            warn,
            h("div", { class: "exam-layout" },
                h("section", { class: "panel" },
                    h("div", { class: "question-head" }, h("span", {}, `${t("question")} ${run.at + 1} ${t("of")} ${run.items.length}`), flagButton),
                    h("fieldset", {},
                        h("legend", { tabindex: "-1", "data-focus": true }, tx(q.question)),
                        h("p", { class: "muted" }, answerHint(q)),
                        optionList({ question: q, order: item.order, chosen: selection(), locked: false, name: "exam",
                            onchange: (id, checked) => {
                                item.draft = toggleAnswer(q, selection(), id, checked);
                                nextButton.disabled = !ready();
                                save();
                            } })),
                    h("div", { class: "actions spread" },
                        h("button", { class: "button secondary", type: "button", disabled: run.at === 0, onclick: () => go(run.at - 1) }, t("previous")),
                        run.at < run.items.length - 1
                            ? h("div", { class: "button-pair" },
                                h("button", { class: "button secondary", type: "button", onclick: skip }, t("skipQuestion")),
                                nextButton)
                            : h("button", { class: "button", type: "button", onclick: openDialog }, t("submit")))),
                h("aside", { class: "panel" }, h("h2", {}, t("overview")), grid))
        ];
    }

    /* Result and review */

    function resultView() {
        const passed = hasPassed(last);
        const checked = last.items.map((item, i) => { const q = pool.get(item.id); return { item, q, number: i + 1, ok: isCorrect(q, item.chosen) }; });
        const shown = checked.filter(x => !onlyWrong || !x.ok);

        return [
            h("section", { class: `result ${passed ? "pass" : "fail"}` },
                h("h1", { tabindex: "-1", "data-focus": true }, `${passed ? t("passed") : t("failed")}: ${Math.round(percentOf(last))} %`),
                timedOut && h("p", {}, t("timeUp")),
                h("p", {}, `${t("quizDone", { a: last.right, b: last.total })}. ${t("needed", { p: passPercent })}`),
                h("div", { class: "actions" }, h("button", { class: "button light", type: "button", onclick: () => { last = null; draw(true); } }, t("newExam")))),

            h("section", { class: "panel" },
                h("h2", {}, t("byVideo")),
                h("ul", { class: "topic-results" }, course.lessons.map(l => {
                    const mine = checked.filter(x => x.q.topic === l.id);
                    if (!mine.length) return null;   // this video had no question in the exam
                    const right = mine.filter(x => x.ok).length;
                    return h("li", {},
                        h("span", {}, tx(l.title)),
                        h("progress", { max: mine.length, value: right, "aria-hidden": "true" }),
                        h("span", {}, `${right} / ${mine.length}`),
                        right < mine.length && h("a", { href: `learning.html?video=${l.id}`, "aria-label": `${t("repeatVideo")}: ${tx(l.title)}` }, t("repeatVideo")));
                }))),

            h("section", { class: "review" },
                h("div", { class: "section-head" }, h("h2", {}, t("review")),
                    h("div", { class: "segmented", role: "group", "aria-label": t("review") },
                        [[true, "onlyWrong"], [false, "showAll"]].map(([value, key]) => h("button", { type: "button", "aria-pressed": String(onlyWrong === value), onclick: () => { onlyWrong = value; draw(); } }, t(key))))),
                shown.length === 0 && h("p", {}, t("noneWrong")),
                shown.map(({ item, q, number, ok }) => h("details", { class: "panel" },
                    h("summary", {}, h("span", { class: ok ? "good" : "bad" }, icon(ok ? "check" : "cross"), h("span", { class: "visually-hidden" }, ok ? t("correct") : t("incorrect"))),
                        h("span", {}, `${number}. ${tx(q.question)}`)),
                    !isAnswered(item) && h("p", { class: "muted" }, t("notAnswered")),
                    optionList({ question: q, order: item.order, chosen: item.chosen, locked: true, name: `review-${q.id}`, onchange() {} }))))
        ];
    }

    function draw(focus) {
        clearInterval(timer);
        const view = run ? runView() : last ? resultView() : startView();
        if (!view) return;   // time ran out while drawing, finish() has drawn the result
        main.replaceChildren(...view.flat(Infinity).filter(Boolean));
        if (focus) { window.scrollTo(0, 0); main.querySelector("[data-focus]")?.focus({ preventScroll: true }); }
    }

    return () => { draw(); return main; };
});
