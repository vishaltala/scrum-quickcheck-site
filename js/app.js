/* Shared code for all pages: language, progress, header, footer */

const LANG_KEY = "sqc-lang";
const PROGRESS_KEY = "sqc-progress";

/* Storage that keeps working if the browser blocks localStorage */

const memory = {};

export const store = {
    get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? (memory[key] ?? fallback) : JSON.parse(raw);
        } catch {
            return memory[key] ?? fallback;
        }
    },
    set(key, value) {
        memory[key] = value;
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
    },
    remove(key) {
        delete memory[key];
        try { localStorage.removeItem(key); } catch { /* private mode */ }
    }
};

/* Texts of the user interface */

const TEXT = {
    de: {
        home: "Kurs", learning: "Lernen", training: "Üben", catalog: "Fragenkatalog", exam: "Prüfungsmodus",
        siteLanguage: "Sprache der Website", skip: "Zum Inhalt springen", mainNav: "Hauptnavigation",
        heroTitle: "Bereite dich auf die PSM I vor",
        heroText: "{v} kurze Comic-Videos, Lesetexte und {q} Übungsfragen zu Scrum-Theorie, Werten, Team, Events und Artefakten. Alles auf Deutsch und Englisch.",
        start: "Kurs starten", resume: "Weiterlernen", toExam: "Zum Prüfungsmodus",
        waysTitle: "Lernen oder Üben?", waysNote: "Am besten erst lernen, dann üben. Du kannst aber auch direkt mit dem Üben beginnen.",
        learnHead: "Ein Thema verstehen", learnText: "Schau ein kurzes Comic-Video, lies den passenden Text und teste dich danach mit Fragen.", learnFor: "Richtig für dich, wenn ein Thema neu ist oder du es auffrischen möchtest.", toLearn: "Zum Lernen",
        practiceHead: "Dein Wissen prüfen", practiceText: "Beantworte nur Fragen, ohne Video und Text. Nach jeder Antwort siehst du, was richtig ist und warum.", practiceFor: "Richtig für dich, wenn du ein Thema schon kennst und deine Lücken finden möchtest.", toPractice: "Zum Üben",
        learnHint: "Hier lernst du das Thema kennen: Video ansehen, Text lesen, Fragen beantworten.", learnHintLink: "Nur Fragen üben",
        practiceHint: "Das Thema ist noch neu für dich?", practiceHintLink: "Erst lernen",
        whyTitle: "Warum es Scrum QuickCheck gibt",
        whyText: "Scrum soll man nicht nur auswendig lernen, sondern verstehen und anwenden können. Deshalb vermitteln wir es verständlich, spielerisch und praxisnah: mit kurzen Comic-Videos und mit Fragen, die erklären, warum eine Antwort richtig oder falsch ist.",
        whyFor: "Für alle, die neu in Scrum sind, sich auf die PSM I vorbereiten oder ihr Wissen auffrischen möchten.",
        storyTitle: "Unsere Projektgeschichte",
        story1: "Die Idee", story1Text: "Wir sind ein vierköpfiges Scrum Team. Scrum QuickCheck ist unser Projekt im Scrum-Kurs: Wir erklären Scrum und arbeiten dabei selbst mit Scrum.",
        story2: "Der erste Sprint, Dezember 2026", story2Text: "Wir haben klein begonnen: mit den ersten Comic-Videos und fünf Quizfragen.",
        story3: "Heute", story3Text: "Daraus sind {v} Videos, {q} Übungsfragen und ein Prüfungsmodus geworden. Mit dem Feedback unserer Stakeholder verbessern wir die Seite weiter.",
        courseContent: "Kursinhalt", chapter: "Kapitel", chapters: "Kapitel", videos: "Videos", comingSoon: "In Vorbereitung", video: "Video", questions: "Fragen", minutes: "Minuten",
        of: "von", videosDone: "Videos abgeschlossen", done: "Abgeschlossen",
        watched: "Video angesehen", read: "Text gelesen", practiced: "Fragen geübt", open: "offen",
        examTitle: "Prüfungsmodus",
        examIntro: "Wähle zwischen kurzen Prüfungseinheiten und der vollständigen PSM-I-Prüfungssimulation. Die Fragen werden zufällig aus dem gesamten Fragenkatalog gezogen.",
        timeLimit: "Minuten Zeit", toPass: "zum Bestehen",
        scopeTitle: "Was dieser Kurs abdeckt",
        scopeText: "Der Kurs behandelt die Scrum-Definition, die Theorie, die Werte, das Scrum Team, die Events und die Artefakte. Lies vor der echten PSM I trotzdem auch den vollständigen Scrum Guide 2020. Er ist kurz und die Grundlage der Prüfung.",
        readGuide: "Scrum Guide 2020 öffnen",
        audio: "Sprache im Video", captions: "Untertitel", transcript: "Transkript",
        transcriptHint: "Klicke auf einen Satz, um zur Stelle im Video zu springen.",
        screenEnglish: "Die Texte im Bild sind in beiden Fassungen auf Englisch.",
        tabRead: "Lesen", tabQuestions: "Fragen", lessonTabs: "Lerninhalte",
        markRead: "Als gelesen markieren", markedRead: "Gelesen", example: "Beispiel", examTip: "Prüfungstipp",
        videoEnded: "Video beendet. Teste jetzt, was du behalten hast.", answerNow: "Fragen beantworten",
        previousVideo: "Vorheriges Video", nextVideo: "Nächstes Video", videoError: "Das Video konnte nicht geladen werden. Prüfe, ob der Ordner „videos“ vorhanden ist.",
        quizIntro: "Wie viele Fragen möchtest du beantworten? Nach jeder Antwort siehst du die Begründungen.",
        quick: "Kurztest mit {n} Fragen", all: "Alle {n} Fragen", best: "Bestes Ergebnis",
        question: "Frage", chooseOne: "Wähle eine Antwort.", chooseN: "Wähle {n} Antworten.",
        confirm: "Antwort bestätigen", next: "Nächste Frage", result: "Ergebnis anzeigen",
        correct: "Richtig", incorrect: "Leider falsch", yourAnswer: "Deine Antwort", correctAnswer: "Richtige Antwort",
        quizDone: "{a} von {b} richtig", quizGreat: "Sehr gut. Dieses Thema sitzt.", quizOk: "Guter Anfang. Wiederhole die Fragen, die noch nicht saßen.", quizLow: "Lies den Text noch einmal und versuche es dann erneut.",
        again: "Neue Runde", repeatWrong: "Falsche Fragen wiederholen", backToVideo: "Zum Video",
        trainingTitle: "Üben nach Kapiteln", trainingText: "Hier prüfst du dein Wissen nur mit Fragen, ohne Video und Text. Wähle ein Thema. Nach jeder Antwort siehst du, was richtig ist und warum.", practice: "Üben", notYet: "Noch nicht geübt",
        catalogTitle: "Fragenkatalog", catalogText: "Alle {n} Fragen mit Lösungen und Begründungen. Aus diesem Katalog zieht auch der Prüfungsmodus seine Fragen.",
        search: "Suche", searchHint: "Begriff oder Nummer", topic: "Kapitel oder Video", allChapters: "Alle Kapitel", wholeChapter: "Ganzes Kapitel {n}",
        level: "Schwierigkeit", allLevels: "Alle Fragen", onlyHard: "Nur schwierige", hard: "Schwierig",
        oneCorrect: "Eine richtige Antwort", manyCorrect: "{n} richtige Antworten", showSolution: "Lösung anzeigen", hideSolution: "Lösung ausblenden", toVideo: "Zu Video {n}",
        shownOf: "{a} von {b} Fragen", noQuestions: "Keine passenden Fragen gefunden. Ändere den Suchbegriff oder die Filter.",
        examRules: "So funktioniert es",
        rule1: "{n} Fragen in {m} Minuten. Die Zeit läuft weiter, auch wenn du die Seite schließt.",
        rule2: "Zum Bestehen brauchst du {p} %. Das sind {x} richtige Antworten.",
        rule3: "Du kannst Fragen überspringen, markieren und später ändern.",
        rule4: "Bei mehreren richtigen Antworten zählt die Frage nur, wenn alle stimmen.",
        rule5: "Die Auswertung mit Begründungen siehst du nach der Abgabe.",
        startExam: "Prüfung starten", examLanguageNote: "Die echte PSM I gibt es auf Englisch, nicht auf Deutsch. Übe deshalb auch einmal mit englischen Fragen.",
        timeLeft: "Verbleibende Zeit", answered: "beantwortet", submit: "Abgeben", flag: "Markieren", flagged: "Markiert",
        previous: "Zurück", nextShort: "Weiter", skipQuestion: "Überspringen", overview: "Fragenübersicht", submitTitle: "Prüfung abgeben?",
        submitOpen: "{n} Fragen sind noch offen. Offene Fragen zählen als falsch.", submitOpen1: "Eine Frage ist noch offen. Offene Fragen zählen als falsch.", submitAll: "Du hast alle Fragen beantwortet.",
        submitYes: "Jetzt abgeben", submitNo: "Weiter bearbeiten", minutesLeft: "Noch {n} Minuten", timeUp: "Die Zeit ist abgelaufen. Deine Antworten wurden automatisch abgegeben.",
        passed: "Bestanden", failed: "Nicht bestanden", needed: "Zum Bestehen nötig: {p} %", byVideo: "Ergebnis nach Videos", review: "Antworten durchsehen",
        onlyWrong: "Nur falsche", showAll: "Alle", newExam: "Neue Prüfung starten", notAnswered: "Nicht beantwortet", noneWrong: "Keine falschen Antworten.", repeatVideo: "Video wiederholen",
        history: "Deine letzten Versuche", stateAnswered: "beantwortet", stateOpen: "offen", stateFlagged: "markiert",
        source: "Fachliche Grundlage", authors: "von Ken Schwaber und Jeff Sutherland, Lizenz",
        adapted: "Inhalte gekürzt und mit eigenen Beispielen ergänzt.",
        disclaimer: "Unabhängiges Lernprojekt. Nicht mit Scrum.org verbunden. Die Übungsfragen sind keine echten Prüfungsfragen.",
        loadError: "Die Kursdaten konnten nicht geladen werden. Öffne die Website über einen lokalen Server, zum Beispiel Live Server."
    },
    en: {
        home: "Course", learning: "Learn", training: "Practice", catalog: "Question catalog", exam: "Exam mode",
        siteLanguage: "Website language", skip: "Skip to content", mainNav: "Main navigation",
        heroTitle: "Get ready for the PSM I",
        heroText: "{v} short comic videos, reading passages and {q} practice questions on Scrum theory, values, team, events and artifacts. Everything in English and German.",
        start: "Start course", resume: "Continue learning", toExam: "Go to exam mode",
        waysTitle: "Learn or practice?", waysNote: "It works best to learn first, then practice. You can also start with practice right away.",
        learnHead: "Understand a topic", learnText: "Watch a short comic video, read the matching text, then test yourself with questions.", learnFor: "Right for you if a topic is new or you want to refresh it.", toLearn: "Go to Learn",
        practiceHead: "Check what you know", practiceText: "Answer questions only, without video and text. After each answer you see what is correct and why.", practiceFor: "Right for you if you already know a topic and want to find your gaps.", toPractice: "Go to Practice",
        learnHint: "Get to know the topic here: watch the video, read the text, answer the questions.", learnHintLink: "Practice questions only",
        practiceHint: "Is the topic still new to you?", practiceHintLink: "Learn first",
        whyTitle: "Why we made Scrum QuickCheck",
        whyText: "Scrum is not something to memorize. You should understand it and be able to use it. That is why we teach it in a clear, playful and practical way: with short comic videos, and with questions that explain why an answer is right or wrong.",
        whyFor: "For everyone who is new to Scrum, preparing for the PSM I or refreshing their knowledge.",
        storyTitle: "Our project story",
        story1: "The idea", story1Text: "We are a Scrum Team of four. Scrum QuickCheck is our project in a Scrum course: we explain Scrum, and we use Scrum ourselves to build it.",
        story2: "The first Sprint, December 2026", story2Text: "We started small: with the first comic videos and five quiz questions.",
        story3: "Today", story3Text: "It has grown into {v} videos, {q} practice questions and an exam mode. We keep improving the site with feedback from our stakeholders.",
        courseContent: "Course content", chapter: "Chapter", chapters: "chapters", videos: "videos", comingSoon: "Coming soon", video: "Video", questions: "questions", minutes: "minutes",
        of: "of", videosDone: "videos completed", done: "Completed",
        watched: "Video watched", read: "Text read", practiced: "Questions practiced", open: "open",
        examTitle: "Exam mode",
        examIntro: "Choose between short practice exams and the full PSM I exam simulation. The questions are drawn at random from the whole question catalog.",
        timeLimit: "minutes", toPass: "to pass",
        scopeTitle: "What this course covers",
        scopeText: "The course covers the Scrum definition, theory, values, the Scrum Team, the events and the artifacts. Still read the full Scrum Guide 2020 before the real PSM I. It is short, and the exam is based on it.",
        readGuide: "Open the Scrum Guide 2020",
        audio: "Video language", captions: "Subtitles", transcript: "Transcript",
        transcriptHint: "Click a sentence to jump to that point in the video.",
        screenEnglish: "The text shown in the picture is in English in both versions.",
        tabRead: "Read", tabQuestions: "Questions", lessonTabs: "Learning content",
        markRead: "Mark as read", markedRead: "Read", example: "Example", examTip: "Exam tip",
        videoEnded: "Video finished. Now test what you remember.", answerNow: "Answer questions",
        previousVideo: "Previous video", nextVideo: "Next video", videoError: "The video could not be loaded. Check that the \"videos\" folder exists.",
        quizIntro: "How many questions would you like to answer? You will see the explanations after each answer.",
        quick: "Quick check with {n} questions", all: "All {n} questions", best: "Best result",
        question: "Question", chooseOne: "Choose one answer.", chooseN: "Choose {n} answers.",
        confirm: "Confirm answer", next: "Next question", result: "Show result",
        correct: "Correct", incorrect: "Not correct", yourAnswer: "Your answer", correctAnswer: "Correct answer",
        quizDone: "{a} of {b} correct", quizGreat: "Very good. You know this topic.", quizOk: "Good start. Repeat the questions you missed.", quizLow: "Read the text once more, then try again.",
        again: "New round", repeatWrong: "Repeat missed questions", backToVideo: "Go to video",
        trainingTitle: "Practice by chapter", trainingText: "Check what you know with questions only, without video and text. Choose a topic. After each answer you see what is correct and why.", practice: "Practice", notYet: "Not practiced yet",
        catalogTitle: "Question catalog", catalogText: "All {n} questions with solutions and explanations. The exam mode draws its questions from this catalog too.",
        search: "Search", searchHint: "Word or number", topic: "Chapter or video", allChapters: "All chapters", wholeChapter: "Whole chapter {n}",
        level: "Difficulty", allLevels: "All questions", onlyHard: "Only difficult", hard: "Difficult",
        oneCorrect: "One correct answer", manyCorrect: "{n} correct answers", showSolution: "Show solution", hideSolution: "Hide solution", toVideo: "Go to video {n}",
        shownOf: "{a} of {b} questions", noQuestions: "No matching questions found. Change the search term or the filters.",
        examRules: "How it works",
        rule1: "{n} questions in {m} minutes. The clock keeps running even if you close the page.",
        rule2: "You need {p}% to pass. That is {x} correct answers.",
        rule3: "You can skip questions, flag them and change them later.",
        rule4: "If a question has several correct answers, it only counts if all of them are right.",
        rule5: "You will see the results and explanations after you submit.",
        startExam: "Start exam", examLanguageNote: "The real PSM I is available in English but not in German, so practicing in English is a good idea.",
        timeLeft: "Time left", answered: "answered", submit: "Submit", flag: "Flag", flagged: "Flagged",
        previous: "Back", nextShort: "Next", skipQuestion: "Skip", overview: "Question overview", submitTitle: "Submit the exam?",
        submitOpen: "{n} questions are still open. Open questions count as wrong.", submitOpen1: "One question is still open. Open questions count as wrong.", submitAll: "You have answered all questions.",
        submitYes: "Submit now", submitNo: "Keep working", minutesLeft: "{n} minutes left", timeUp: "Time is up. Your answers were submitted automatically.",
        passed: "Passed", failed: "Not passed", needed: "Needed to pass: {p}%", byVideo: "Result by video", review: "Review answers",
        onlyWrong: "Only wrong", showAll: "All", newExam: "Start a new exam", notAnswered: "Not answered", noneWrong: "No wrong answers.", repeatVideo: "Repeat video",
        history: "Your last attempts", stateAnswered: "answered", stateOpen: "open", stateFlagged: "flagged",
        source: "Based on the", authors: "by Ken Schwaber and Jeff Sutherland, license",
        adapted: "Content shortened, with examples added.",
        disclaimer: "Independent learning project. Not affiliated with Scrum.org. The practice questions are not real exam questions.",
        loadError: "The course data could not be loaded. Open the website through a local server, for example Live Server."
    }
};

/* Language */

let lang = store.get(LANG_KEY, "de") === "en" ? "en" : "de";

export const getLang = () => lang;
export const tx = object => object[lang];

export function t(key, values = {}) {
    let text = TEXT[lang][key] ?? key;
    for (const [name, value] of Object.entries(values)) text = text.replace(`{${name}}`, value);
    return text.replaceAll("PSM I", "PSM\u00a0I");
}

/* Small helper that creates elements without innerHTML */

export function h(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) {
        if (value === false || value === null || value === undefined) continue;
        if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
        else if (name === "class") node.className = value;
        else if (value === true) node.setAttribute(name, "");
        else node.setAttribute(name, value);
    }
    node.append(...children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false));
    return node;
}

const ICONS = {
    play: "M8 5v14l11-7z",
    check: "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z",
    cross: "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z",
    flag: "M6 3h12l-3 5 3 5H8v8H6z",
    down: "M12 15.4 5.3 8.7l1.4-1.4 5.3 5.3 5.3-5.3 1.4 1.4z"
};

export function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("icon");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", ICONS[name]);
    svg.append(path);
    return svg;
}

/* Turns **text** into bold text */

export const rich = text => text.split("**").map((part, i) => i % 2 ? h("strong", {}, part) : part);

export const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

/* Learning progress, stored only in this browser */

export const LEARNING_PASS_PERCENT = 80;

export function progress(topic) {
    const all = store.get(PROGRESS_KEY, {});
    return {
        video: false,
        read: false,
        best: null,
        verifiedBest: null,
        ...all[topic]
    };
}

export function saveProgress(topic, change) {
    const all = store.get(PROGRESS_KEY, {});
    all[topic] = { ...progress(topic), ...change };
    store.set(PROGRESS_KEY, all);
}

export const videoDone = topic => {
    const p = progress(topic);
    return p.video && p.read && p.best !== null;
};

export const learningSuccess = topic => {
    const p = progress(topic);
    return p.verifiedBest !== null &&
        p.verifiedBest >= LEARNING_PASS_PERCENT;
};

/* Data */

const cache = {};

export function loadJSON(url) {
    cache[url] ??= fetch(url).then(response => {
        if (!response.ok) throw new Error(`${url}: ${response.status}`);
        return response.json();
    });
    return cache[url];
}

/* The 10 practice questions of a video, or with all = true every question of the catalog */

export async function loadQuestions(lesson, all = false) {
    const own = (await loadJSON(lesson.questions)).questions;
    let shared = [];
    if (lesson.sharedQuestions) {
        const file = await loadJSON(lesson.sharedQuestions.file);
        shared = file.questions.filter(q => lesson.sharedQuestions.ids.includes(q.id));
    }
    return [...shared, ...own].filter(q => all || q.use !== "exam").map(q => ({ ...q, topic: lesson.id }));
}

/* Options in random order, but True always before False */

export const optionOrder = question => {
    const ids = question.options.map(option => option.id);
    return question.type === "true_false" ? ids : shuffle(ids);
};

export const isCorrect = (question, chosen) =>
    question.options.every(option => option.correct === chosen.includes(option.id));

/* Page frame */

const PAGES = [["index.html", "home"], ["learning.html", "learning"], ["training.html", "training"], ["catalog.html", "catalog"], ["exam.html", "exam"]];

function header() {
    const here = location.pathname.split("/").pop() || "index.html";
    return h("header", { class: "site-header" },
        h("a", { class: "skip", href: "#main" }, t("skip")),
        h("a", { class: "brand", href: "index.html" }, "Scrum QuickCheck"),
        h("nav", { "aria-label": t("mainNav") }, PAGES.map(([href, key]) =>
            h("a", { href, "aria-current": href === here ? "page" : null }, t(key)))),
        languageSwitch());
}

function languageSwitch() {
    return h("div", { class: "site-language" },
        h("span", { id: "site-language-label" }, t("siteLanguage")),
        h("div", { class: "segmented", role: "group", "aria-labelledby": "site-language-label" },
            [["de", "Deutsch"], ["en", "English"]].map(([code, name]) =>
                h("button", { type: "button", lang: code, "aria-pressed": String(lang === code), onclick: () => setLang(code) }, name))));
}

function footer(course) {
    const link = (href, text) => h("a", { href, target: "_blank", rel: "noopener noreferrer" }, text);
    return h("footer", { class: "site-footer" },
        h("p", {}, t("source"), lang === "de" ? ": " : " ", link(course.source, `Scrum Guide ${course.guideVersion}`), " ", t("authors"), " ",
            link("https://creativecommons.org/licenses/by-sa/4.0/", "CC BY-SA 4.0"), ". ", t("adapted")),
        h("p", {}, t("disclaimer")));
}

let rerender = () => {};

export function setLang(code) {
    if (code === lang) return;
    lang = code;
    store.set(LANG_KEY, code);
    rerender();
    document.querySelector(`.site-header .segmented [lang="${code}"]`)?.focus();
}

/* Every page calls start() with a function that returns the content of <main> */

export async function start(titleKey, view) {
    try {
        const course = await loadJSON("data/course.json");
        const draw = await view(course);
        rerender = () => {
            document.documentElement.lang = lang;
            document.title = `${t(titleKey)} | Scrum QuickCheck`;
            const main = h("main", { id: "main", tabindex: "-1" });
            const content = draw();
            main.append(...[content].flat(Infinity).filter(Boolean));
            document.body.replaceChildren(header(), main, footer(course));
        };
        rerender();
    } catch (error) {
        console.error(error);
        document.body.replaceChildren(h("p", { class: "load-error", role: "alert" }, t("loadError")));
    }
}
