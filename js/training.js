/* Practice by chapter and video */

import { start, t, tx, h, progress, loadQuestions } from "./app.js";
import { createQuiz } from "./quiz.js";

start("training", async course => {
    const wanted = Number(new URLSearchParams(location.search).get("video"));
    const lesson = course.lessons.find(l => l.id === wanted);

    if (lesson) {
        const quiz = createQuiz({
            lesson, questions: await loadQuestions(lesson), quickCount: course.quickCheckQuestions,
            resultLink: () => h("a", { class: "button secondary", href: `learning.html?video=${lesson.id}` }, t("backToVideo"))
        });
        return () => [h("h1", { class: "page-title small" }, `${t("video")} ${lesson.id}: ${tx(lesson.title)}`), h("section", { class: "panel narrow" }, quiz.view())];
    }

    const counts = (await Promise.all(course.lessons.map(lesson => loadQuestions(lesson)))).map(q => q.length);

    return () => [
        h("h1", { class: "page-title" }, t("trainingTitle")),
        h("p", { class: "lead page-hint" }, t("trainingText"), " ",
            h("span", {}, t("practiceHint"), " ", h("a", { href: "learning.html" }, t("practiceHintLink")))),
        course.chapters.filter(chapter => chapter.lessons.length).map(chapter => h("section", { class: "chapter-block" },
            h("h2", {}, `${t("chapter")} ${chapter.id}: ${tx(chapter.title)}`),
            h("ul", { class: "practice-list" }, chapter.lessons.map(id => {
                const l = course.lessons.find(x => x.id === id);
                const { best } = progress(l.id);
                return h("li", {},
                    h("img", { src: l.poster, alt: "", width: 1280, height: 720 }),
                    h("div", {}, h("h3", {}, `${t("video")} ${l.id}: ${tx(l.title)}`),
                        h("p", {}, `${counts[course.lessons.indexOf(l)]} ${t("questions")}. ${best === null ? t("notYet") : `${t("best")}: ${best} %`}`)),
                    h("a", { class: "button secondary", href: `training.html?video=${l.id}`, "aria-label": `${t("practice")}: ${tx(l.title)}` }, t("practice")));
            }))))
    ];
});
