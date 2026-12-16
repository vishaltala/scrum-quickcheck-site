/* Practice quiz with direct feedback. Used on the learning and training pages. */

import { t, tx, h, icon, shuffle, optionOrder, isCorrect, progress, saveProgress } from "./app.js";

/* Answer options, also used by the exam */

export function optionList({ question, order, chosen, locked, name, onchange }) {
    const multiple = question.type === "multiple_choice";
    return h("div", { class: "options" }, order.map(id => {
        const option = question.options.find(o => o.id === id);
        const picked = chosen.includes(id);
        const state = locked ? (option.correct ? " correct" : picked ? " incorrect" : "") : "";
        return h("label", { class: `option${state}${locked ? " locked" : ""}` },
            h("input", { type: multiple ? "checkbox" : "radio", name, value: id, checked: picked, disabled: locked, onchange: event => onchange(id, event.target.checked) }),
            h("span", { class: "option-body" },
                h("span", { class: "option-text" }, tx(option)),
                locked && (option.correct || picked) && h("span", { class: "option-state" },
                    icon(option.correct ? "check" : "cross"),
                    picked ? `${t("yourAnswer")}${option.correct ? `, ${t("correct").toLowerCase()}` : ""}` : t("correctAnswer")),
                locked && h("span", { class: "why" }, tx(option.explanation))));
    }));
}

export function toggleAnswer(question, chosen, id, checked) {
    if (question.type !== "multiple_choice") return [id];
    return checked ? [...chosen, id] : chosen.filter(x => x !== id);
}

export const neededCount = question => question.options.filter(o => o.correct).length;

export const answerHint = question =>
    question.type === "multiple_choice" ? t("chooseN", { n: neededCount(question) }) : t("chooseOne");

/* Returns an object whose view() can be drawn again at any time, e.g. after a language change */

export function createQuiz({ lesson, questions, quickCount, resultLink }) {
    const box = h("div", { class: "quiz" });
    let run = null;

    const begin = (list, verified = true) => {
    run = {
        items: list.map(q => ({
            q,
            order: optionOrder(q),
            chosen: [],
            confirmed: false
        })),
        at: 0,
        finished: false,
        verified
    };
    draw(true);
};

    const draw = focus => {
        box.replaceChildren(...[!run ? intro() : run.finished ? summary() : question()].flat());
        if (focus) box.querySelector("[data-focus]")?.focus();
    };

    const intro = () => {
        const { best } = progress(lesson.id);
        return [
            h("h2", { tabindex: "-1", "data-focus": true }, `${t("tabQuestions")}: ${tx(lesson.title)}`),
            h("p", {}, t("quizIntro")),
            best !== null && h("p", { class: "muted" }, `${t("best")}: ${best} %`),
            h("div", { class: "actions" },
                h("button", { class: "button", type: "button", onclick: () => begin(shuffle(questions).slice(0, quickCount)) }, t("quick", { n: quickCount })),
                h("button", { class: "button secondary", type: "button", onclick: () => begin(shuffle(questions)) }, t("all", { n: questions.length })))
        ].filter(Boolean);
    };

    const question = () => {
        const item = run.items[run.at];
        const { q } = item;
        const last = run.at === run.items.length - 1;
        const ready = () => q.type === "multiple_choice" ? item.chosen.length === neededCount(q) : item.chosen.length === 1;
        const confirm = h("button", { class: "button", type: "button", disabled: !ready(), onclick: () => { item.confirmed = true; draw(); box.querySelector(".verdict").focus(); } }, t("confirm"));
        const ok = item.confirmed && isCorrect(q, item.chosen);

        return [
            h("div", { class: "quiz-progress" },
                h("span", {}, `${t("question")} ${run.at + 1} ${t("of")} ${run.items.length}`),
                h("progress", { max: run.items.length, value: run.at + (item.confirmed ? 1 : 0), "aria-hidden": "true" })),
            h("fieldset", {},
                h("legend", { tabindex: "-1", "data-focus": true }, tx(q.question)),
                h("p", { class: "muted" }, answerHint(q)),
                optionList({ question: q, order: item.order, chosen: item.chosen, locked: item.confirmed, name: `quiz-${lesson.id}`,
                    onchange: (id, checked) => { item.chosen = toggleAnswer(q, item.chosen, id, checked); confirm.disabled = !ready(); } })),
            item.confirmed && h("p", { class: `verdict ${ok ? "good" : "bad"}`, tabindex: "-1" }, icon(ok ? "check" : "cross"), ok ? t("correct") : t("incorrect")),
            h("div", { class: "actions" }, item.confirmed
                ? h("button", { class: "button", type: "button", onclick: () => { if (last) finish(); else { run.at++; draw(true); } } }, last ? t("result") : t("next"))
                : confirm)
        ].filter(Boolean);
    };

    const finish = () => {
    run.finished = true;

    const right = run.items.filter(
        i => isCorrect(i.q, i.chosen)
    ).length;

    const percent = Math.round(
        right / run.items.length * 100
    );

    const previous = progress(lesson.id);

    const change = {
        best: Math.max(percent, previous.best ?? 0)
    };

    if (run.verified) {
        change.verifiedBest = Math.max(
            percent,
            previous.verifiedBest ?? 0
        );
    }

    saveProgress(lesson.id, change);

    box.dispatchEvent(
        new CustomEvent("quizdone", { bubbles: true })
    );

    draw(true);
};

    const summary = () => {
        const wrong = run.items.filter(i => !isCorrect(i.q, i.chosen)).map(i => i.q);
        const right = run.items.length - wrong.length;
        const share = right / run.items.length;
        return [
            h("h2", { tabindex: "-1", "data-focus": true }, t("quizDone", { a: right, b: run.items.length })),
            h("progress", { class: "score", max: run.items.length, value: right, "aria-hidden": "true" }),
            h("p", {}, share >= 0.85 ? t("quizGreat") : share >= 0.5 ? t("quizOk") : t("quizLow")),
            h("div", { class: "actions" },
                wrong.length > 0 && h("button", { class: "button", type: "button", onclick: () => begin(shuffle(wrong), false) }, t("repeatWrong")),
                h("button", { class: `button${wrong.length ? " secondary" : ""}`, type: "button", onclick: () => { run = null; draw(true); } }, t("again")),
                resultLink && resultLink())
        ];
    };

    return { view() { draw(); return box; } };
}
