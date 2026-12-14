/* Course page */

import { start, t, tx, h, icon, clock, progress, videoDone } from "./app.js";

function lessonRow(l) {
    const p = progress(l.id);
    const steps = [[p.video, "watched"], [p.read, "read"], [p.best !== null, "practiced"]].filter(([ok]) => ok);
    return h("li", {},
        h("a", { class: "lesson-row", href: `learning.html?video=${l.id}` },
            h("span", { class: "thumb" }, h("img", { src: l.poster, alt: "", loading: "lazy", width: 1280, height: 720 }), h("span", { class: "time" }, clock(l.seconds))),
            h("span", { class: "lesson-info" },
                h("strong", {}, `${t("video")} ${l.id}: ${tx(l.title)}`),
                h("span", {}, tx(l.summary)),
                steps.length > 0 && h("span", { class: "done-steps" }, steps.map(([, key]) => h("span", {}, icon("check"), t(key)))))));
}

start("home", async course => () => {
    const { lessons, exam } = course;
    const started = lessons.some(l => { const p = progress(l.id); return p.video || p.read || p.best !== null; });
    const next = lessons.find(l => !videoDone(l.id)) ?? lessons[0];
    const doneCount = lessons.filter(l => videoDone(l.id)).length;
    const minutes = Math.round(lessons.reduce((sum, l) => sum + l.seconds, 0) / 60);
    const nextUrl = `learning.html?video=${next.id}`;

    return [
        h("section", { class: "hero" },
            h("div", { class: "hero-text" },
                h("h1", {}, t("heroTitle")),
                h("p", {}, t("heroText")),
                h("div", { class: "actions" },
                    h("a", { class: "button light", href: nextUrl }, started ? t("resume") : t("start")),
                    h("a", { class: "button outline-light", href: "exam.html" }, t("toExam")))),
            h("a", { class: "hero-preview", href: nextUrl, "aria-label": `${started ? t("resume") : t("start")}: ${tx(next.title)}` },
                h("img", { src: next.poster, alt: "", width: 1280, height: 720 }),
                h("span", { class: "play" }, icon("play")),
                h("span", { class: "preview-title" }, `${t("video")} ${next.id}: ${tx(next.title)}`))),

        h("section", { class: "course" },
            h("div", { class: "section-head" },
                h("h2", {}, t("courseContent")),
                h("p", {}, `${course.chapters.length} ${t("chapters")}, ${lessons.length} ${t("videos")} (${minutes} ${t("minutes")}), ${exam.questions} ${t("questions")}`)),
            started && h("div", { class: "course-progress" },
                h("progress", { max: lessons.length, value: doneCount, "aria-label": t("videosDone") }),
                h("span", {}, `${doneCount} ${t("of")} ${lessons.length} ${t("videosDone")}`)),
            course.chapters.map(chapter => h("section", { class: "chapter-block" },
                h("h3", {}, `${t("chapter")} ${chapter.id}: ${tx(chapter.title)}`, !chapter.lessons.length && h("span", { class: "soon" }, t("comingSoon"))),
                chapter.lessons.length > 0 && h("ol", { class: "lesson-list" }, chapter.lessons.map(id => lessonRow(lessons.find(l => l.id === id))))))),

        h("section", { class: "exam-panel" },
            h("div", {},
                h("h2", {}, t("examTitle")),
                h("p", {}, t("examIntro")),
                h("a", { class: "button", href: "exam.html" }, t("toExam"))),
            h("dl", { class: "facts" },
                [[exam.questions, t("questions")], [exam.minutes, t("timeLimit")], [`${exam.passPercent} %`, t("toPass")]]
                    .map(([value, label]) => h("div", {}, h("dt", {}, label), h("dd", {}, String(value)))))),

        h("section", { class: "scope" },
            h("h2", {}, t("scopeTitle")),
            h("p", {}, t("scopeText")),
            h("a", { href: course.source, target: "_blank", rel: "noopener noreferrer" }, t("readGuide")))
    ];
});
