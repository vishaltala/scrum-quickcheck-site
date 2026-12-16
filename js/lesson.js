/* Course player: video, transcript, reading passage and questions. Chapter list on the left. */

import { start, t, tx, h, icon, rich, clock, store, getLang, progress, saveProgress, videoDone, loadJSON, loadQuestions } from "./app.js";
import { createQuiz } from "./quiz.js";

const SETTINGS_KEY = "sqc-player";

/* Splits long sentences into short subtitle lines. Timing inside a sentence is estimated from text length. */

function subtitleCues(scenes) {
    const cues = [];
    for (const [from, to, sentence] of scenes.flat()) {
        const parts = Math.ceil(sentence.length / 80);
        const size = Math.ceil(sentence.length / parts);
        const lines = [];
        let line = "";
        for (const word of sentence.split(" ")) {
            if (line && line.length + word.length + 1 > size + 6) { lines.push(line); line = word; }
            else line = line ? `${line} ${word}` : word;
        }
        lines.push(line);
        let time = from;
        for (const text of lines) {
            const end = time + (to - from) * text.length / lines.join("").length;
            cues.push([time, end, text]);
            time = end;
        }
    }
    return cues;
}

start("learning", async course => {
    const wanted = Number(new URLSearchParams(location.search).get("video")) || 1;
    const lesson = course.lessons.find(l => l.id === wanted) ?? course.lessons[0];
    const [transcript, questions] = await Promise.all([loadJSON(lesson.transcript), loadQuestions(lesson)]);

    const settings = { audio: null, captions: false, transcript: false, ...store.get(SETTINGS_KEY, {}) };
    const save = () => store.set(SETTINGS_KEY, settings);
    const quiz = createQuiz({
        lesson, questions, quickCount: course.quickCheckQuestions,
        resultLink: () => { const n = course.lessons.find(l => l.id === lesson.id + 1); return n && h("a", { class: "button secondary", href: `learning.html?video=${n.id}` }, t("nextVideo")); }
    });

    let tab = location.hash === "#questions" ? "questions" : "read";
    let video = null;
    let ended = false;
    let openChapter = course.chapters.find(c => c.lessons.includes(lesson.id))?.id;
    let listOpen = false;   // only used on small screens, where the list is collapsed

    return () => {
        const audio = () => settings.audio ?? getLang();
        const before = video && { time: video.currentTime, playing: !video.paused && !video.ended };

        video = h("video", { controls: true, playsinline: true, preload: "metadata", poster: lesson.poster, "aria-label": tx(lesson.title) });
        const track = {};
        const errorText = h("p", { class: "video-error", role: "alert", hidden: true }, t("videoError"));
        const transcriptBox = h("div", { class: "transcript", id: "transcript", hidden: !settings.transcript });
        const endNote = h("div", { class: "end-note", hidden: !ended }, h("p", {}, t("videoEnded")),
            h("button", { class: "button", type: "button", onclick: () => showTab("questions", true) }, t("answerNow")));
        const sidebar = h("ol", { class: "chapters", id: "chapters" });
        let sentences = [];

        /* Subtitles */

        function applyCaptions() {
            for (const code of ["de", "en"]) {
                if (!track[code]) continue;
                track[code].mode = settings.captions && code === audio() ? "showing" : "disabled";
            }
            captionsButton.setAttribute("aria-pressed", String(settings.captions));
        }

        for (const code of ["de", "en"]) {
            track[code] = video.addTextTrack("subtitles", code === "de" ? "Deutsch" : "English", code);
            track[code].mode = "hidden";
            for (const [from, to, text] of subtitleCues(transcript[code])) track[code].addCue(new VTTCue(from, to, text));
        }

        /* Video file for the chosen language, continuing at the same position */

        function loadVideo(time = 0, playing = false) {
            errorText.hidden = true;
            video.src = lesson.video[audio()];
            if (time > 0 || playing) {
                video.addEventListener("loadedmetadata", () => { video.currentTime = time; if (playing) video.play().catch(() => {}); }, { once: true });
            }
        }

        /* Transcript */

        function fillTranscript() {
            sentences = [];
            transcriptBox.lang = audio();
            transcriptBox.replaceChildren(h("p", { class: "muted", lang: getLang() }, t("transcriptHint")),
                ...transcript[audio()].map(scene => h("p", { class: "scene" },
                    h("span", { class: "stamp" }, clock(scene[0][0])),
                    h("span", {}, scene.flatMap(([from, to, text]) => {
                        const button = h("button", { type: "button", onclick: () => { video.currentTime = from + 0.01; video.play().catch(() => {}); } }, text);
                        sentences.push({ from, to, button });
                        return [button, " "];
                    })))));
        }

        function followTranscript() {
            const now = video.currentTime;
            for (const s of sentences) {
                const active = now >= s.from && now < s.to;
                if (active && !s.button.classList.contains("active") && !transcriptBox.hidden && !video.paused) {
                    const box = transcriptBox.getBoundingClientRect(), line = s.button.getBoundingClientRect();
                    if (line.top < box.top || line.bottom > box.bottom) transcriptBox.scrollTop += line.top - box.top - 40;
                }
                s.button.classList.toggle("active", active);
            }
        }

        /* Controls below the video */

        const audioButtons = ["de", "en"].map(code => h("button", {
            type: "button", lang: code, "aria-pressed": String(audio() === code),
            onclick: () => {
                if (audio() === code) return;
                const state = [video.currentTime, !video.paused && !video.ended];
                settings.audio = code;
                save();
                audioButtons.forEach(b => b.setAttribute("aria-pressed", String(b.lang === code)));
                loadVideo(...state);
                applyCaptions();
                fillTranscript();
            }
        }, code === "de" ? "Deutsch" : "English"));

        const captionsButton = h("button", { class: "toggle", type: "button", onclick: () => { settings.captions = !settings.captions; save(); applyCaptions(); } }, t("captions"));
        const transcriptButton = h("button", {
            class: "toggle", type: "button", "aria-pressed": String(settings.transcript), "aria-controls": "transcript",
            onclick: () => {
                settings.transcript = !settings.transcript;
                save();
                transcriptBox.hidden = !settings.transcript;
                transcriptButton.setAttribute("aria-pressed", String(settings.transcript));
                followTranscript();
            }
        }, t("transcript"));

        /* Events */

        video.addEventListener("timeupdate", () => {
            followTranscript();
            if (video.duration && video.currentTime / video.duration > 0.9 && !progress(lesson.id).video) {
                saveProgress(lesson.id, { video: true });
                drawOutline();
            }
        });
        video.addEventListener("ended", () => { ended = true; endNote.hidden = false; });
        video.addEventListener("play", () => { ended = false; endNote.hidden = true; });
        video.addEventListener("error", () => { errorText.hidden = false; });

        /* Chapter list: choosing a chapter shows its videos */

        function videoLink(l) {
            const p = progress(l.id);
            const count = [p.video, p.read, p.best !== null].filter(Boolean).length;
            return h("li", {}, h("a", { href: `learning.html?video=${l.id}`, "aria-current": l.id === lesson.id ? "page" : null },
                h("span", { class: `dot${videoDone(l.id) ? " full" : ""}` }, videoDone(l.id) ? icon("check") : icon("play")),
                h("span", {}, h("strong", {}, `${t("video")} ${l.id}: ${tx(l.title)}`),
                    h("small", {}, videoDone(l.id) ? t("done") : count ? `${count} ${t("of")} 3` : `${clock(l.seconds)} min`))));
        }

        function drawOutline() {
            sidebar.replaceChildren(...course.chapters.map(chapter => {
                const videos = chapter.lessons.map(id => course.lessons.find(l => l.id === id));
                const content = h("div", { class: "chapter-content", id: `chapter-${chapter.id}` },
                    videos.length ? h("ol", {}, videos.map(videoLink)) : h("p", { class: "muted" }, t("comingSoon")));
                const button = h("button", {
                    type: "button", "aria-controls": `chapter-${chapter.id}`,
                    onclick: () => { openChapter = openChapter === chapter.id ? null : chapter.id; showChapter(); }
                }, h("span", { class: "chapter-name" }, h("small", {}, `${t("chapter")} ${chapter.id}`), h("strong", {}, tx(chapter.title))), icon("down"));
                return h("li", { "data-chapter": chapter.id }, h("h3", {}, button), content);
            }));
            showChapter();
        }

        function showChapter() {
            for (const item of sidebar.children) {
                const open = Number(item.dataset.chapter) === openChapter;
                item.querySelector("h3 button").setAttribute("aria-expanded", String(open));
                item.querySelector(".chapter-content").hidden = !open;
            }
        }

        const listButton = h("button", {
            class: "list-toggle", type: "button", "aria-expanded": String(listOpen), "aria-controls": "chapters",
            onclick: () => { listOpen = !listOpen; side.classList.toggle("open", listOpen); listButton.setAttribute("aria-expanded", String(listOpen)); }
        }, t("courseContent"), icon("down"));
        const side = h("aside", { class: `player-side${listOpen ? " open" : ""}`, "aria-label": t("courseContent") },
            listButton, h("h2", {}, t("courseContent")), sidebar,
            h("a", { class: "button secondary", href: "exam.html" }, t("toExam")));

        /* Reading passage */

        const blocks = lesson.reading.map(block => {
            const content = tx(block);
            switch (block.type) {
                case "h": return h("h3", {}, content);
                case "list": return h("ul", {}, content.map(x => h("li", {}, rich(x))));
                case "steps": return h("ol", {}, content.map(x => h("li", {}, rich(x))));
                case "quote": return h("blockquote", {}, content, h("cite", {}, `Scrum Guide ${course.guideVersion}`));
                case "example": return h("div", { class: "note" }, h("strong", {}, t("example")), h("p", {}, rich(content)));
                case "tip": return h("div", { class: "note tip" }, h("strong", {}, t("examTip")), h("p", {}, rich(content)));
                default: return h("p", {}, rich(content));
            }
        });
        const readLabel = () => progress(lesson.id).read ? [icon("check"), t("markedRead")] : [t("markRead")];
        const readButton = h("button", {
            class: "button secondary", type: "button", "aria-pressed": String(progress(lesson.id).read),
            onclick: () => {
                saveProgress(lesson.id, { read: !progress(lesson.id).read });
                readButton.replaceChildren(...readLabel());
                readButton.setAttribute("aria-pressed", String(progress(lesson.id).read));
                drawOutline();
            }
        }, readLabel());

        /* Tabs */

        const panels = {
            read: h("div", { role: "tabpanel", id: "panel-read", "aria-labelledby": "tab-read", class: "reading" }, h("h2", {}, tx(lesson.title)), blocks, h("div", { class: "actions" }, readButton)),
            questions: h("div", { role: "tabpanel", id: "panel-questions", "aria-labelledby": "tab-questions", onquizdone: drawOutline }, quiz.view())
        };
        const tabs = Object.fromEntries([["read", "tabRead"], ["questions", "tabQuestions"]].map(([key, label]) =>
            [key, h("button", { role: "tab", type: "button", id: `tab-${key}`, "aria-controls": `panel-${key}`, onclick: () => showTab(key),
                onkeydown: e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { showTab(key === "read" ? "questions" : "read"); tabs[tab].focus(); } } },
                t(label), key === "questions" && h("span", { class: "count" }, String(questions.length)))]));

        function showTab(key, jump) {
            tab = key;
            for (const name of Object.keys(panels)) {
                panels[name].hidden = name !== key;
                tabs[name].setAttribute("aria-selected", String(name === key));
                tabs[name].tabIndex = name === key ? 0 : -1;
            }
            history.replaceState(null, "", key === "questions" ? "#questions" : location.pathname + location.search);
            if (jump) { tabs[key].scrollIntoView({ block: "start" }); tabs[key].focus({ preventScroll: true }); }
        }

        const neighbor = (offset, key) => {
            const other = course.lessons.find(l => l.id === lesson.id + offset);
            return other ? h("a", { href: `learning.html?video=${other.id}` }, h("small", {}, t(key)), tx(other.title)) : h("span", {});
        };

        loadVideo(before?.time, before?.playing);
        fillTranscript();
        applyCaptions();
        drawOutline();
        showTab(tab);

        return [
            h("h1", { class: "page-title small" }, `${t("video")} ${lesson.id}: ${tx(lesson.title)}`),
            h("p", { class: "muted lesson-hint" }, t("learnHint"), " ", h("a", { href: `training.html?video=${lesson.id}` }, t("learnHintLink"))),
            h("div", { class: "player-layout" }, side,
                h("div", { class: "player-main" },
                    h("div", { class: "video-frame" }, video), errorText,
                    h("div", { class: "player-bar" },
                        h("div", { class: "player-audio" }, h("span", { id: "audio-label" }, t("audio")), h("div", { class: "segmented", role: "group", "aria-labelledby": "audio-label" }, audioButtons)),
                        h("div", { class: "player-toggles" }, captionsButton, transcriptButton)),
                    h("p", { class: "muted fine" }, t("screenEnglish")),
                    transcriptBox, endNote,
                    h("div", { class: "tabs", role: "tablist", "aria-label": t("lessonTabs") }, tabs.read, tabs.questions),
                    h("div", { class: "panel" }, panels.read, panels.questions),
                    h("div", { class: "neighbors" }, neighbor(-1, "previousVideo"), neighbor(1, "nextVideo"))))
        ];
    };
});
