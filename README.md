# Android Exam Preperation:

A browser-based trainer for an Android exam (Kotlin and Jetpack Compose) with two kinds of questions: multiple-select (MSQ) and single-answer tests. It includes 93 MSQ, 38 single-answer questions, 24 flashcards and 31 true/false "trap" statements.

**[Open the live site](https://imankai.github.io/mobile-exam-prep/)**

It is a static site in plain HTML, CSS and JavaScript, with no build step and no dependencies. The interface and explanations are in Russian; the questions are in English, like the exam itself.

## Features

- **Trainer** (Тренажёр): filter questions by exam, topic, past mistakes or questions you haven't tried yet.
  - *Practice mode* explains every option after each question.
  - *Exam mode* shows the score and all explanations at the end.
- **Single-answer tests** (Тесты A–E): five options, one correct. They have their own filter and are not mixed into the MSQ exams.
- **Beyond the lectures** (Вне лекций): 15 of the questions cover topics that are not in the course materials. They are hidden from all other filters and quizzes and open with their own button; ones you get wrong also appear among past mistakes.
- **Flashcards** (Карточки): flip a card, then mark it as known or repeat it later.
- **Traps** (Ловушки): decide whether a typical exam statement is true, then reveal the answer.
- **Textbook** (Учебник): course theory in Russian and English, 13 chapters with quizzes for each one and read marks.
- **Keyboard shortcuts**: `A`–`F` select options, `Enter` submits and moves on.
- **Saved progress** and automatic light and dark themes.

An MSQ answer counts as correct only if every correct option is selected and no incorrect one is.

## Topics

Kotlin, Compose, state, lists, Material 3, architecture, navigation, coroutines, Retrofit, Room, DataStore, WorkManager and testing.

## Getting started

```bash
git clone https://github.com/imankai/mobile-exam-prep.git
cd mobile-exam-prep
```

Open `index.html` in a browser. No server is needed.

To use a local server instead, run `npx serve .` (requires Node.js) or the Live Server extension for VS Code.

## Project structure

| File | Contents |
| --- | --- |
| `index.html` | Page markup |
| `style.css` | Styles, light and dark themes |
| `app.js` | Application logic |
| `data/data.js` | Questions, flashcards and traps |
| `data/textbook.js` | Generated textbook data, do not edit by hand |
| `docs/theory.md`, `docs/theory.en.md` | Textbook source in Russian and its English translation |
| `docs/code-comments.en.json` | English translation of comments inside the code samples |
| `docs/chapters.json` | Questions linked to each textbook chapter |
| `tools/build-textbook.js` | Builds `data/textbook.js` from `docs/` |
| `tools/check-data.js` | Data validation script |

## Adding a question

Add an object to the `qs` array in `data/data.js`:

```js
{"id": "e3-27", "exam": 3, "n": 27, "sec": "Room", "q": "Which statements are true?", "code": null, "opts": ["First", "Second", "Third", "Fourth"], "ans": "AC", "explain": ["Why A is correct", "Why B is wrong", "Why C is correct", "Why D is wrong"], "why": "Main idea. Как запомнить: a memory tip."}
```

| Field | Meaning |
| --- | --- |
| `id` | Unique ID: exam number and question number |
| `type` | Optional: `"single"` for a single-answer question; omit for MSQ |
| `extra` | Optional: `true` if the topic is not in the course materials; omit otherwise |
| `exam`, `n` | Exam number and question number within it |
| `sec` | Topic |
| `q` | Question text |
| `code` | Code snippet, or `null` |
| `opts` | 2 to 6 answer options |
| `ans` | Letters of all correct options |
| `explain` | Array with one explanation per option, in the same order, in Russian: why it is correct or not |
| `why` | Summary in Russian: the main idea, then a memory tip that starts with `Как запомнить:` |

A single-answer question uses an `id` like `s1-39`, `"exam": 0`, exactly 5 options and one letter in `ans`.

Wrap inline code in backticks in `q`, `opts`, `explain` and `why`. New exam numbers and topics appear in the filters automatically.

Do not change existing IDs, because saved progress depends on them.

To show the question at the end of a textbook chapter, add its ID to `docs/chapters.json` and run `node tools/build-textbook.js`.

Then validate the data (requires Node.js):

```bash
node tools/check-data.js
```

## Deployment

To publish with GitHub Pages, open **Settings → Pages**, choose **Deploy from a branch**, and select `main` and `/ (root)`. Any other static hosting also works.

## Progress storage

Progress is kept in the browser's `localStorage`, so it does not sync between browsers or devices. To clear question progress, use the "Сбросить прогресс" button on the trainer's start screen.
