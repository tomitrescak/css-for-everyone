"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import dynamic from "next/dynamic";
import type { CampaignLevel, LevelCodeVersion, QuizQuestion } from "./level-types";
import styles from "./quiz-level.module.css";
import { recordLevelProgress } from "./campaign-progress";
import useDriverTour from "./use-driver-tour";
import type { DriveStep } from "driver.js";
import { correctQuizChoices, isCorrectQuizSelection, quizResultFeedback } from "./quiz-answers";
import { versionCssContent } from "./content-version";
import QuizMarkdown from "./quiz-markdown";
import { MAXIMIZE_EVENT, readMaximized } from "./maximize-state";
import { hasQuizExampleSource, resolveQuizExample, showQuizExamplePreview } from "./quiz-example";

const QUIZ_SOURCE_TOUR_STEP: DriveStep = {
  element: '[data-tour="quiz-source-switch"]',
  popover: { title: "Compare the versions", description: "Use Question Preview and Original in the HTML or CSS header to switch between the question's changed code and the worked example. Each header switches independently.", side: "bottom" },
};

const QUIZ_TOUR_STEPS: DriveStep[] = [
  { element: '[data-tour="level-navigation"]', popover: { title: "Move through the campaign", description: "Use the previous and next arrows to move between levels. Question controls stay in the quiz panel." } },
  { element: '[data-tour="quiz-example"]', popover: { title: "Study the worked example", description: "On the left, compare the HTML, the CSS and the rendered result. Some questions let you switch a header between Question Preview and Original.", side: "right" } },
  QUIZ_SOURCE_TOUR_STEP,
  { element: '[data-tour="quiz-question"]', popover: { title: "One question at a time", description: "The quiz on the right shows a single question with a progress bar.", side: "left" } },
  { element: '[data-tour="quiz-choices"]', popover: { title: "Pick your answer", description: "Choose an answer. Some questions let you select several.", side: "left" } },
  { element: '[data-tour="quiz-actions"]', popover: { title: "Check, then continue", description: "Check your answer to see the explanation, then move on with Next question. After the last one you get your score, with Start over and Next level.", side: "left" } },
];

const MonacoCode = dynamic(() => import("./monaco-code"), { ssr: false, loading: () => <div className={styles.exampleEditorLoading}>Loading highlighted code…</div> });

function exampleDocument(html: string, css: string) {
  const safeCss = css.replace(/<\/style/gi, "<\\/style");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{min-height:100%;margin:0;padding:0}*,*:before,*:after{box-sizing:border-box}body{font-family:Arial,sans-serif}</style><style>${safeCss}</style></head><body>${html}</body></html>`;
}

type QuizExampleData = NonNullable<NonNullable<CampaignLevel["quiz"]>["example"]>;

export function QuizRenderedExample({ title, source, hiddenReason }: { title: string; source: LevelCodeVersion; hiddenReason?: string }) {
  return <figure className={styles.examplePreviewPane}><figcaption><span>RENDERED RESULT</span><small>HTML + CSS</small></figcaption>{hiddenReason
    ? <div className={styles.examplePreviewHidden} role="note"><strong>Result hidden</strong><p>{hiddenReason}</p></div>
    : <iframe title={`${title} rendered example`} sandbox="allow-same-origin" srcDoc={exampleDocument(source.html, source.css)} />}</figure>;
}

const SPLITTER_STEP = 0.02;

/** Drag handle that resizes the two grid tracks around it and remembers the split. */
function QuizSplitter({ storageKey, variables, minFirst, minSecond, label }: { storageKey: string; variables: [string, string]; minFirst: number; minSecond: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fraction, setFraction] = useState<number>();

  const apply = (value: number, persist = false) => {
    const parent = ref.current?.parentElement;
    const splitter = ref.current;
    if (!parent || !splitter) return;
    const vertical = splitter.offsetWidth > splitter.offsetHeight;
    const size = vertical ? parent.clientHeight : parent.clientWidth;
    const min = Math.min(minFirst / size, .5), max = Math.max(1 - minSecond / size, .5);
    const next = Math.min(Math.max(value, min), max);
    parent.style.setProperty(variables[0], `minmax(0,${next.toFixed(4)}fr)`);
    parent.style.setProperty(variables[1], `minmax(0,${(1 - next).toFixed(4)}fr)`);
    setFraction(next);
    if (persist) try { localStorage.setItem(storageKey, String(next)); } catch {}
  };

  useLayoutEffect(() => {
    let stored: number | undefined;
    try { stored = Number.parseFloat(localStorage.getItem(storageKey) ?? ""); } catch {}
    if (stored && Number.isFinite(stored)) apply(stored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const position = (event: PointerEvent<HTMLDivElement>) => {
    const parent = ref.current?.parentElement;
    if (!parent || !ref.current) return 0;
    const rect = parent.getBoundingClientRect();
    return ref.current.offsetWidth > ref.current.offsetHeight ? (event.clientY - rect.top) / rect.height : (event.clientX - rect.left) / rect.width;
  };
  const current = () => {
    const splitter = ref.current, parent = splitter?.parentElement;
    if (fraction !== undefined || !splitter || !parent) return fraction ?? .5;
    const vertical = splitter.offsetWidth > splitter.offsetHeight;
    return vertical ? splitter.offsetTop / parent.clientHeight : splitter.offsetLeft / parent.clientWidth;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.parentElement?.setAttribute("data-resizing", "");
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) apply(position(event));
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    event.currentTarget.parentElement?.removeAttribute("data-resizing");
    apply(position(event), true);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const delta = { ArrowLeft: -SPLITTER_STEP, ArrowUp: -SPLITTER_STEP, ArrowRight: SPLITTER_STEP, ArrowDown: SPLITTER_STEP }[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    apply(current() + delta, true);
  };

  return <div ref={ref} className={styles.splitter} role="separator" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((fraction ?? .5) * 100)}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onKeyDown={onKeyDown}
    onDoubleClick={(event) => { const parent = event.currentTarget.parentElement; parent?.style.removeProperty(variables[0]); parent?.style.removeProperty(variables[1]); setFraction(undefined); try { localStorage.removeItem(storageKey); } catch {} }} />;
}

function hiddenPreviewReason(renderPreview: "yes" | "no" | "answer" | undefined, hasOriginal: boolean) {
  const original = hasOriginal ? " Switch to Original to see the worked example rendered." : "";
  return renderPreview === "answer"
    ? `Predict what this code renders first. The result appears after you check your answer.${original}`
    : `This question asks you to work out the result from the code alone, so it is not rendered.${original}`;
}

export function QuizExample({ example, question, answered = false, onChange }: { example?: QuizExampleData; question?: QuizQuestion; answered?: boolean; onChange?: (example: QuizExampleData) => void }) {
  const editable = !!onChange;
  const [previewSources, setPreviewSources] = useState({ html: false, css: false });
  const [codeTab, setCodeTab] = useState<"html" | "css">("html");
  const questionExample = question?.questionExample;
  const hasQuestionSource = hasQuizExampleSource(questionExample);
  if (!example && !hasQuestionSource) return null;
  const title = example?.title ?? "Question example";
  const source = resolveQuizExample(example, questionExample, previewSources);
  const showPreview = showQuizExamplePreview(questionExample, answered, previewSources);
  return <section className={styles.exampleSection} aria-label={editable ? undefined : title} aria-labelledby={editable ? "quiz-example-title" : undefined} data-tour="quiz-example">
    {editable && example && <header className={styles.exampleHeader}><div className={styles.exampleHeaderFields}>
      <span className={styles.eyebrow}>WORKED EXAMPLE</span>
      <input id="quiz-example-title" className={styles.exampleTitleInput} aria-label="Example title" value={example.title} onChange={(event) => onChange({ ...example, title: event.target.value })} />
      <textarea className={styles.exampleDescriptionInput} aria-label="Example description" value={example.description ?? ""} rows={2} onChange={(event) => onChange({ ...example, description: event.target.value })} />
    </div></header>}
    <div className={`${styles.exampleWorkspace} ${showPreview || !editable ? "" : styles.exampleWorkspaceNoPreview}`}>
      <div className={styles.exampleCodeColumn}>
        {(["html", "css"] as const).map((language) => <figure key={language} className={styles.exampleCodePane} data-active={codeTab === language}><figcaption>{editable
          ? <span>{language.toUpperCase()}</span>
          : <button type="button" className={styles.exampleCodeTab} aria-pressed={codeTab === language} onClick={() => setCodeTab(language)}>{language.toUpperCase()}</button>}
          {!editable && questionExample?.[language]?.trim() ? <div className={styles.exampleSourceToggle} data-tour="quiz-source-switch" role="group" aria-label={`${language.toUpperCase()} source`}>
            {(["preview", "original"] as const).map((mode) => <button type="button" key={mode} aria-label={`Show ${language.toUpperCase()} ${mode}`} aria-pressed={previewSources[language] === (mode === "preview")} onClick={() => setPreviewSources((previous) => ({ ...previous, [language]: mode === "preview" }))}>{mode === "preview" ? "Question Preview" : "Original"}</button>)}
          </div> : <small>{language === "html" ? "Structure" : "Styles"}</small>}</figcaption><div className={styles.exampleEditor}>
          <MonacoCode language={language} value={source[language]} onChange={(value) => { if (example) onChange?.({ ...example, [language]: value }); }} readOnly={!editable} />
        </div></figure>)}
      </div>
      {!editable && <QuizSplitter storageKey="gem-runner-quiz-code-split" variables={["--quiz-code-track", "--quiz-render-track"]} minFirst={220} minSecond={180} label="Resize code and rendered result" />}
      {(showPreview || !editable) && <QuizRenderedExample title={title} source={source} hiddenReason={showPreview ? undefined : hiddenPreviewReason(questionExample?.renderPreview, !!example)} />}
    </div>
  </section>;
}

function QuizFeedback({ question, isCorrect, original, showExample = true }: { question: QuizQuestion; isCorrect?: boolean; original?: QuizExampleData; showExample?: boolean }) {
  const example = showExample && hasQuizExampleSource(question.explanationExample) && resolveQuizExample(resolveQuizExample(original, question.questionExample), question.explanationExample);
  const [view, setView] = useState<"view" | "html" | "css">("view");
  return <div className={`${styles.explanation} ${isCorrect === undefined ? styles.explanationPreview : isCorrect ? styles.explanationCorrect : styles.explanationIncorrect}`}>
    <p><strong>{isCorrect === undefined ? "Explanation:" : isCorrect ? "That's right." : "Not quite."}</strong> <QuizMarkdown text={question.explanation} /></p>
    {example && <section className={styles.explanationExample} aria-label="Changed example">
      <header className={styles.explanationHeader}>
        <h3>The changed example</h3>
        <div className={styles.explanationTabs} role="tablist" aria-label="Changed example view">
          {(["view", "html", "css"] as const).map((tab) => <button type="button" role="tab" key={tab} aria-selected={view === tab} className={view === tab ? styles.explanationTabActive : ""} onClick={() => setView(tab)}>{tab === "view" ? "View" : tab.toUpperCase()}</button>)}
        </div>
      </header>
      <div className={styles.explanationBody}>
        {view === "view"
          ? <iframe title="Changed example rendered result" sandbox="allow-same-origin" srcDoc={exampleDocument(example.html, example.css)} />
          : <MonacoCode key={view} language={view} value={example[view]} onChange={() => {}} readOnly />}
      </div>
    </section>}
  </div>;
}

function QuizResult({ score, total, onRetry, onNext }: { score: number; total: number; onRetry: () => void; onNext?: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const feedback = quizResultFeedback(score, total);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return <dialog ref={dialogRef} className={styles.resultDialog} aria-labelledby="quiz-result-title" aria-describedby="quiz-result-message" onCancel={(event) => event.preventDefault()}>
    <div className={styles.resultSparkles} aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
    <div className={styles.resultEmblem} aria-hidden="true">{feedback.tier === "success" ? "✦" : "◆"}</div>
    <span className={styles.resultEyebrow}>QUIZ COMPLETE</span>
    <h2 id="quiz-result-title">{feedback.heading}</h2>
    <div className={styles.resultScore} aria-label={`${score} out of ${total} correct`}>
      <strong>{score}</strong><span> / {total}</span>
    </div>
    <div className={styles.resultScoreLabel}>QUESTIONS CORRECT</div>
    <p id="quiz-result-message">{feedback.message}</p>
    <div className={styles.resultActions}>
      <button type="button" className={feedback.tier === "practice" || !onNext ? styles.primaryButton : styles.secondaryButton} onClick={onRetry} autoFocus>Start over</button>
      {onNext && <button type="button" className={feedback.tier === "practice" ? styles.secondaryButton : styles.primaryButton} onClick={onNext}>Next level →</button>}
    </div>
  </dialog>;
}

export default function QuizLevel({ level, locale = "en-US", nextLevel, onSelectLevel, tourEnabled = true, adminPreview = false, questionPreviewOnly = false, previewQuestionIndex = 0 }: {
  level: CampaignLevel;
  locale?: string;
  nextLevel?: Pick<CampaignLevel, "levelId">;
  onSelectLevel: (id: string) => void;
  tourEnabled?: boolean;
  adminPreview?: boolean;
  questionPreviewOnly?: boolean;
  previewQuestionIndex?: number;
}) {
  const quiz = level.quiz ?? { instructions: "Choose the best answer for each question.", questions: [] };
  const example = quiz.example;
  const [answers, setAnswers] = useState<Record<number, number[]>>({});
  const [checked, setChecked] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [current, setCurrent] = useState(0);
  const [maximized, setMaximized] = useState(false);
  const total = quiz.questions.length;
  const score = quiz.questions.filter((question, index) => isCorrectQuizSelection(question, answers[index])).length;
  const styleRef = useRef<HTMLStyleElement>(null);
  const [scopeUnsupported, setScopeUnsupported] = useState(false);

  useEffect(() => {
    const style = styleRef.current;
    if (!style || !quiz.css) return;
    if (typeof CSSScopeRule === "undefined") {
      setScopeUnsupported(true);
      return;
    }
    setScopeUnsupported(false);
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(versionCssContent(quiz.css, level.contentVersion));
    style.textContent = `@scope {\n${Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n")}\n}`;
  }, [quiz.css, level.contentVersion]);

  useEffect(() => {
    const sync = () => setMaximized(readMaximized());
    sync();
    window.addEventListener(MAXIMIZE_EVENT, sync);
    return () => window.removeEventListener(MAXIMIZE_EVENT, sync);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset whenever the level or its questions change
  useEffect(() => {
    setAnswers({});
    setChecked([]);
    setCurrent(0);
    setFinished(false);
  }, [level.levelId, level.quiz]);

  const checkQuestion = (index: number) => {
    if (!answers[index]?.length) return;
    setChecked((current) => current.includes(index) ? current : [...current, index]);
  };
  const finish = () => {
    setFinished(true);
    if (!adminPreview) recordLevelProgress(locale, level.levelId, quiz.questions.length ? score / quiz.questions.length * 100 : 0);
  };
  const reset = () => { setAnswers({}); setChecked([]); setCurrent(0); setFinished(false); };
  const previewIndex = Math.min(Math.max(previewQuestionIndex, 0), Math.max(total - 1, 0));
  const previewQuestion = quiz.questions[previewIndex];
  const activeQuestion = questionPreviewOnly ? previewQuestion : quiz.questions[current];
  useDriverTour("quiz", QUIZ_TOUR_STEPS, tourEnabled, {
    type: "quiz-source-switch",
    target: '[data-tour="quiz-source-switch"]',
    steps: [QUIZ_SOURCE_TOUR_STEP],
    enabled: hasQuizExampleSource(activeQuestion?.questionExample),
  });

  if (questionPreviewOnly) {
    if (!previewQuestion) return <p className={styles.emptyQuiz}>This quiz has no questions to preview.</p>;

    const isChecked = checked.includes(previewIndex);
    const correct = correctQuizChoices(previewQuestion);
    const multiple = correct.length > 1;
    const selection = answers[previewIndex] ?? [];
    const isCorrect = isCorrectQuizSelection(previewQuestion, selection);

    return <main className={`${styles.quizPage} ${styles.adminQuestionPreview}`}>
      {quiz.css && <style ref={styleRef} />}
      {quiz.css && scopeUnsupported && <p role="status">This browser does not support scoped quiz styles.</p>}
      <section className={styles.quizPanel} aria-label={`Question ${previewIndex + 1} preview`}>
        <article className={`${styles.questionCard} quiz-question`} data-question={previewIndex + 1}>
          <div className={styles.questionNumber}>QUESTION {previewIndex + 1} OF {total} <span>{isChecked ? (isCorrect ? "CORRECT" : "REVIEW") : multiple ? "SELECT ALL THAT APPLY" : "CHOOSE ONE"}</span></div>
          <div className={styles.progress} aria-hidden="true"><span style={{ width: `${(previewIndex + (isChecked ? 1 : 0)) / total * 100}%` }} /></div>
          <h2 className="quiz-prompt"><QuizMarkdown text={previewQuestion.prompt} /></h2>
          <div className={styles.choiceList} data-tour="quiz-choices">
            {previewQuestion.choices.map((choice, choiceIndex) => <button type="button" aria-pressed={selection.includes(choiceIndex)} disabled={isChecked} key={`${previewIndex}-${choice}`} data-option={choiceIndex + 1} className={`${styles.choice} quiz-option ${selection.includes(choiceIndex) ? styles.choiceSelected : ""} ${isChecked && correct.includes(choiceIndex) ? styles.choiceCorrect : ""} ${isChecked && selection.includes(choiceIndex) && !correct.includes(choiceIndex) ? styles.choiceIncorrect : ""}`} onClick={() => setAnswers((previousAnswers) => {
              const previous = previousAnswers[previewIndex] ?? [];
              return { ...previousAnswers, [previewIndex]: !multiple ? [choiceIndex] : previous.includes(choiceIndex) ? previous.filter((position) => position !== choiceIndex) : [...previous, choiceIndex] };
            })}>
              <span>{String.fromCharCode(65 + choiceIndex)}</span><span className={styles.choiceText}><QuizMarkdown text={choice} /></span>
            </button>)}
          </div>
          <div className={styles.answerPreview}>
            <strong>{correct.length === 1 ? "Answer" : "Answers"}:</strong>
            {correct.length ? correct.map((index) => <div key={index}>{String.fromCharCode(65 + index)}. <QuizMarkdown text={previewQuestion.choices[index]} /></div>) : <div>No correct option selected.</div>}
          </div>
          <QuizFeedback key={`${level.levelId}-${previewIndex}`} question={previewQuestion} isCorrect={isChecked ? isCorrect : undefined} showExample={false} />
          {!isChecked && <div className={styles.footerActions} data-tour="quiz-actions">
            <button type="button" className={styles.checkButton} onClick={() => checkQuestion(previewIndex)} disabled={!selection.length}>Check answer</button>
          </div>}
        </article>
      </section>
    </main>;
  }

  return <main className={`${styles.quizPage} ${maximized || adminPreview ? styles.quizPageWide : ""}`}>
    <div className={`${styles.split} ${example || hasQuizExampleSource(quiz.questions[current]?.questionExample) ? "" : styles.splitSingle}`}>
    {(example || hasQuizExampleSource(quiz.questions[current]?.questionExample)) && <>
      <QuizExample key={`${level.levelId}-${current}`} example={example} question={quiz.questions[current]} answered={checked.includes(current)} />
      <QuizSplitter storageKey="gem-runner-quiz-panel-split" variables={["--quiz-example-track", "--quiz-panel-track"]} minFirst={420} minSecond={280} label="Resize example and question" />
    </>}
    <section className={styles.quizPanel} aria-label="Quiz" data-tour="quiz-questions">
      {quiz.css && <style ref={styleRef} />}
      {quiz.css && scopeUnsupported && <p role="status">This browser does not support scoped quiz styles.</p>}
      {!total && <p className={styles.emptyQuiz}>This quiz has no questions yet. Add some in the level admin.</p>}
      {total > 0 && (() => {
        const index = current;
        const question = quiz.questions[index];
        const isChecked = checked.includes(index);
        const correct = correctQuizChoices(question);
        const multiple = correct.length > 1;
        const selection = answers[index] ?? [];
        const isCorrect = isCorrectQuizSelection(question, selection);
        const last = index === total - 1;
        return <article className={`${styles.questionCard} quiz-question`} data-question={index + 1} key={`${level.levelId}-${index}`} data-tour="quiz-question">
          <div className={styles.questionNumber}>QUESTION {index + 1} OF {total} <span>{isChecked ? (isCorrect ? "CORRECT" : "REVIEW") : multiple ? "SELECT ALL THAT APPLY" : "CHOOSE ONE"}</span></div>
          <div className={styles.progress} aria-hidden="true"><span style={{ width: `${(index + (isChecked ? 1 : 0)) / total * 100}%` }} /></div>
          <h2 className="quiz-prompt"><QuizMarkdown text={question.prompt} /></h2>
          <div className={styles.choiceList} data-tour="quiz-choices">
            {question.choices.map((choice, choiceIndex) => <button type="button" aria-pressed={selection.includes(choiceIndex)} disabled={isChecked} key={`${index}-${choice}`} data-option={choiceIndex + 1} className={`${styles.choice} quiz-option ${selection.includes(choiceIndex) ? styles.choiceSelected : ""} ${isChecked && correct.includes(choiceIndex) ? styles.choiceCorrect : ""} ${isChecked && selection.includes(choiceIndex) && !correct.includes(choiceIndex) ? styles.choiceIncorrect : ""}`} onClick={() => setAnswers((previousAnswers) => {
              const previous = previousAnswers[index] ?? [];
              return { ...previousAnswers, [index]: !multiple ? [choiceIndex] : previous.includes(choiceIndex) ? previous.filter((choice) => choice !== choiceIndex) : [...previous, choiceIndex] };
            })}>
              <span>{String.fromCharCode(65 + choiceIndex)}</span><span className={styles.choiceText}><QuizMarkdown text={choice} /></span>
            </button>)}
          </div>
          {isChecked && <QuizFeedback question={question} isCorrect={isCorrect} original={example} />}
          <div className={styles.footerActions} data-tour="quiz-actions">
            {!isChecked
              ? <button type="button" className={styles.checkButton} onClick={() => checkQuestion(index)} disabled={!selection.length}>Check answer</button>
              : <button type="button" className={styles.primaryButton} onClick={last ? finish : () => setCurrent(index + 1)}>{last ? "Finish quiz" : "Next question →"}</button>}
          </div>
        </article>;
      })()}
    </section>
    </div>
    {finished && <QuizResult score={score} total={total} onRetry={reset} onNext={nextLevel ? () => onSelectLevel(nextLevel.levelId) : undefined} />}
  </main>;
}
