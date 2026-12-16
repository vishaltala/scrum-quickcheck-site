/* Course page */

import { start, t, tx, h, icon, clock, progress, videoDone, getLang, learningSuccess, LEARNING_PASS_PERCENT } from "./app.js";
import { store } from "./app.js";

function achievements(course) {
    const de = getLang() === "de";
    const lessons = course.lessons;
    const records = lessons.map(l => progress(l.id));

    const badges = [
        {
            icon: "🎬",
            title: "Video Starter",
            description: de
                ? "Erstes Video angesehen"
                : "Watch your first video",
            unlocked: records.some(p => p.video)
        },
        {
            icon: "📚",
            title: "Scrum Reader",
            description: de
                ? "Erster Lerntext gelesen"
                : "Read your first lesson",
            unlocked: records.some(p => p.read)
        },
        {
            icon: "🏅",
            title: "Scrum Starter",
            description: de
                ? "Erste Lerneinheit abgeschlossen"
                : "Complete your first lesson",
            unlocked: lessons.some(l => videoDone(l.id))
        },
        {
            icon: "🏆",
            title: "Quiz Master",
            description: de
                ? "100 % in einem Quiz erreicht"
                : "Score 100% in a quiz",
            unlocked: records.some(p => p.verifiedBest === 100)
        },
        {
            icon: "🎓",
            title: "Chapter Master",
            description: de
                ? "Ein Kapitel abgeschlossen"
                : "Complete one chapter",
            unlocked: course.chapters.some(ch =>
                ch.lessons.length > 0 &&
                ch.lessons.every(id =>
    videoDone(id) && learningSuccess(id)
)
            )
        },
        {
            icon: "👑",
            title: "Scrum Champion",
            description: de
                ? "Alle verfügbaren Lerneinheiten abgeschlossen"
                : "Complete all available lessons",
            unlocked: lessons.length > 0 &&
                lessons.every(l =>
    videoDone(l.id) && learningSuccess(l.id)
)
        }
    ];

    const count = badges.filter(b => b.unlocked).length;

    return h("section", { class: "achievements" },

        h("h2", {}, de
            ? "Meine Erfolge"
            : "My Achievements"),

        h("p", { class: "muted" },
            de
                ? `${count} von ${badges.length} Erfolgen freigeschaltet`
                : `${count} of ${badges.length} achievements unlocked`
        ),

        h("progress", {
            max: badges.length,
            value: count,
            "aria-label": de ? "Erfolge" : "Achievements"
        }),

        h("div", { class: "achievement-grid" },
            badges.map(b =>
                h("div", {
                    class: b.unlocked
                        ? "achievement unlocked"
                        : "achievement locked"
                },

                    h("span", {
                        class: "achievement-icon",
                        "aria-hidden": "true"
                    }, b.icon),

                    h("h3", {}, b.title),

                    h("p", {}, b.description),

                    h("span", { class: "achievement-status" },
                        b.unlocked
                            ? (de ? "✓ Freigeschaltet" : "✓ Unlocked")
                            : (de ? "🔒 Gesperrt" : "🔒 Locked")
                    )
                )
            )
        )
    );
}
function learningDashboard(course) {
    const de = getLang() === "de";
    const lessons = course.lessons;
    const records = lessons.map(l => progress(l.id));

    const watched = records.filter(p => p.video).length;
    const read = records.filter(p => p.read).length;
    const practiced = records.filter(p => p.best !== null).length;

    const total = lessons.length;
    const successful = lessons.filter(
    l => learningSuccess(l.id)
).length;

const successPercent = total
    ? Math.round(successful / total * 100)
    : 0;
    const overall = total
        ? Math.round((watched + read + practiced) / (total * 3) * 100)
        : 0;
// Exam progress statistics
const examHistory = store.get("sqc-exam-history", []);
const examAttempts = examHistory.length;
const examPassPercent = course.exam.passPercent;

const examScores = examHistory.map(e =>
    e.total > 0 ? e.right / e.total * 100 : 0
);

const passedExams = examScores.filter(
    score => score >= examPassPercent
).length;

const bestExam = examAttempts
    ? Math.round(Math.max(...examScores))
    : 0;

const lastExam = examAttempts
    ? Math.round(examScores[0])
    : 0;

const averageExam = examAttempts
    ? Math.round(examScores.reduce(
        (sum, score) => sum + score, 0
    ) / examAttempts)
    : 0;

    function stat(label, value) {
        return h("div", { class: "progress-stat" },
            h("span", {}, label),
            " ",   // keeps label and number apart even without styles
            h("strong", {}, String(value))
        );
    }

    return h("section", { class: "learning-dashboard" },
h("div", { class: "dual-progress-dashboard" },

    // LEFT SIDE - Learning Progress
    h("div", { class: "progress-column" },

        h("h2", {}, de
            ? "Mein Lernfortschritt"
            : "My Learning Progress"),

        h("div", { class: "progress-stats" },

            stat(de ? "Bearbeitungsfortschritt"
                : "Completion progress",
                `${overall}%`),

            stat(de ? "Lernerfolg"
                : "Learning success",
                `${successPercent}%`),

            stat(de
                ? `Bestandene Quiz (${LEARNING_PASS_PERCENT}%)`
                : `Passed quizzes (${LEARNING_PASS_PERCENT}%)`,
                `${successful} / ${total}`),

            stat(de ? "Videos angesehen"
                : "Videos watched",
                `${watched} / ${total}`),

            stat(de ? "Lerntexte gelesen"
                : "Texts read",
                `${read} / ${total}`),

            stat(de ? "Quiz abgeschlossen"
                : "Quizzes completed",
                `${practiced} / ${total}`)
        )
    ),

    // RIGHT SIDE - Exam Progress
    h("div", { class: "progress-column exam-column" },

        h("h2", {}, de
            ? "Mein Prüfungsfortschritt"
            : "My Exam Progress"),

        h("div", { class: "progress-stats" },

            stat(de ? "Prüfungsversuche gesamt"
                : "Total exam attempts",
                examAttempts),

            stat(de ? "Bestandene Prüfungen"
                : "Passed exams",
                passedExams),

            stat(de ? "Bestes Ergebnis"
                : "Best exam result",
                examAttempts ? `${bestExam}%` : "—"),

            stat(de ? "Letztes Ergebnis"
                : "Last exam result",
                examAttempts ? `${lastExam}%` : "—"),

            stat(de ? "Durchschnittliches Ergebnis"
                : "Average exam result",
                examAttempts ? `${averageExam}%` : "—"),

            stat(de ? "Bestehensgrenze"
                : "Required to pass",
                `${examPassPercent}%`)
        )
    )
),

        course.chapters.map(chapter => {
            const ids = chapter.lessons;

            const completed = ids.reduce((sum, id) => {
                const p = progress(id);
                return sum
                    + Number(p.video)
                    + Number(p.read)
                    + Number(p.best !== null);
            }, 0);

            const percent = ids.length
                ? Math.round(completed / (ids.length * 3) * 100)
                : 0;

            return h("div", { class: "chapter-progress" },
                h("div", { class: "chapter-progress-head" },
                    h("strong", {},
                        `${t("chapter")} ${chapter.id}: ${tx(chapter.title)}`),
                    " ",
                    h("span", {}, ids.length
                        ? `${percent}%`
                        : t("comingSoon"))
                ),
                h("progress", {
                    max: 100,
                    value: percent,
                    "aria-label": tx(chapter.title)
                })
            );
        }),

        h("p", { class: "muted fine" },
            de
                ? "Dein Lernfortschritt wird lokal in diesem Browser gespeichert."
                : "Your learning progress is saved locally in this browser.")
    );
}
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

/* Explains the difference between the pages "Lernen" and "Üben" */

function learnOrPractice(nextUrl) {
    const card = (name, href, page) => h("div", { class: `way way-${name}` },
        h("p", { class: "way-name" }, t(page)),
        h("h3", {}, t(`${name}Head`)),
        h("p", {}, t(`${name}Text`)),
        h("p", { class: "muted" }, t(`${name}For`)),
        h("a", { class: "button secondary", href }, t(name === "learn" ? "toLearn" : "toPractice")));
    return h("section", { class: "ways" },
        h("div", { class: "section-head" }, h("h2", {}, t("waysTitle")), h("p", {}, t("waysNote"))),
        h("div", { class: "way-cards" },
            card("learn", nextUrl, "learning"),
            card("practice", "training.html", "training")));
}

/* Motivation and project story */

function about(course) {
    const values = { v: course.lessons.length, q: course.questionCount };
    return h("section", { class: "about" },
        h("div", {},
            h("h2", {}, t("whyTitle")),
            h("p", {}, t("whyText")),
            h("p", { class: "muted" }, t("whyFor"))),
        h("div", {},
            h("h2", {}, t("storyTitle")),
            h("ol", { class: "story" }, [1, 2, 3].map(n => h("li", {},
                h("strong", {}, t(`story${n}`)),
                h("p", {}, t(`story${n}Text`, values)))))));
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
                h("p", {}, t("heroText", { v: lessons.length, q: course.questionCount })),
                h("div", { class: "actions" },
                    h("a", { class: "button light", href: nextUrl }, started ? t("resume") : t("start")),
                    h("a", { class: "button outline-light", href: "exam.html" }, t("toExam")))),
            h("a", { class: "hero-preview", href: nextUrl, "aria-label": `${started ? t("resume") : t("start")}: ${tx(next.title)}` },
                h("img", { src: next.poster, alt: "", width: 1280, height: 720 }),
                h("span", { class: "play" }, icon("play")),
                h("span", { class: "preview-title" }, `${t("video")} ${next.id}: ${tx(next.title)}`))),
        learnOrPractice(nextUrl),
        about(course),
        learningDashboard(course),
        achievements(course),
        h("section", { class: "course" },
            h("div", { class: "section-head" },
                h("h2", {}, t("courseContent")),
                h("p", {}, `${course.chapters.length} ${t("chapters")}, ${lessons.length} ${t("videos")} (${minutes} ${t("minutes")}), ${course.questionCount} ${t("questions")}`)),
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
