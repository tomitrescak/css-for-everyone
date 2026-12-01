"use client";

import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  getSpellingSuggestions,
  findMisspelledWordAtOffset,
  findMisspelledWords,
  loadSpellchecker,
} from "./spellcheck";

// Explicit worker entries let Turbopack bundle imports instead of emitting raw assets.
globalThis.MonacoEnvironment = {
  getWorker(_workerId, label) {
    switch (label) {
      case "html":
      case "handlebars":
      case "razor":
        return new Worker(
          new URL("monaco-editor/languages/features/html/html.worker.js", import.meta.url),
          { type: "module", name: label },
        );
      case "css":
      case "scss":
      case "less":
        return new Worker(
          new URL("monaco-editor/languages/features/css/css.worker.js", import.meta.url),
          { type: "module", name: label },
        );
      case "json":
        return new Worker(
          new URL("monaco-editor/languages/features/json/json.worker.js", import.meta.url),
          { type: "module", name: label },
        );
      default:
        return new Worker(
          new URL("monaco-editor/editor/common/services/editorWebWorkerMain.js", import.meta.url),
          { type: "module", name: label },
        );
    }
  },
};

loader.config({ monaco });

const exampleTheme = "css-for-everyone-examples";
monaco.editor.defineTheme(exampleTheme, {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "comment.css", foreground: "94a3b8", fontStyle: "italic" },
    { token: "comment.html", foreground: "94a3b8", fontStyle: "italic" },
    { token: "comment.content.html", foreground: "94a3b8", fontStyle: "italic" },
    { token: "tag.css", foreground: "67e8f9" },
    { token: "tag.html", foreground: "67e8f9" },
    { token: "attribute.name", foreground: "c4b5fd" },
    { token: "attribute.value", foreground: "a3e635" },
    { token: "attribute.value.number", foreground: "f9a8d4" },
    { token: "attribute.value.hex", foreground: "f9a8d4" },
    { token: "attribute.value.unit", foreground: "a3e635" },
    { token: "string.css", foreground: "a3e635" },
    { token: "delimiter.html", foreground: "fbbf24" },
    { token: "delimiter.css", foreground: "fbbf24" },
    { token: "delimiter.bracket.css", foreground: "fbbf24" },
    { token: "delimiter.parenthesis.css", foreground: "fbbf24" },
    { token: "keyword.css", foreground: "a3e635" },
  ],
  colors: {
    "editor.background": "#1a1c28",
    "editor.foreground": "#f1f5f9",
    "editorCursor.foreground": "#60d9ff",
    "editorLineNumber.foreground": "#ffffff59",
    "editorLineNumber.activeForeground": "#ffffff",
  },
});

export type SourceDiagnostic = { message: string; start: number; end: number };

type FormatDiagnostic = { message: string; line: number; column: number } | null;

function applyFormatMarker(editor: monaco.editor.IStandaloneCodeEditor, issue: FormatDiagnostic) {
  const model = editor.getModel();
  if (!model) return;
  monaco.editor.setModelMarkers(model, "source-format", issue ? [{
    severity: monaco.MarkerSeverity.Error,
    message: issue.message,
    source: "Prettier",
    startLineNumber: Math.max(1, issue.line),
    endLineNumber: Math.max(1, issue.line),
    startColumn: Math.max(1, issue.column),
    endColumn: Math.max(2, issue.column + 1),
  }] : []);
}

function applySourceDiagnostics(editor: monaco.editor.IStandaloneCodeEditor, diagnostics: SourceDiagnostic[]) {
  const model = editor.getModel();
  if (!model) return;
  const length = model.getValueLength();
  monaco.editor.setModelMarkers(model, "level-restrictions", diagnostics.map(({ message, start, end }) => {
    const from = model.getPositionAt(Math.min(start, length));
    const to = model.getPositionAt(Math.min(Math.max(end, start + 1), length));
    return {
      severity: monaco.MarkerSeverity.Error,
      message,
      source: "Level rules",
      startLineNumber: from.lineNumber,
      startColumn: from.column,
      endLineNumber: to.lineNumber,
      endColumn: to.column,
    };
  }));
}

function applySpellcheckMarkers(
  editor: monaco.editor.IStandaloneCodeEditor,
  value: string,
  language: "html" | "css" | "markdown",
  spellchecker: Awaited<ReturnType<typeof loadSpellchecker>>,
) {
  const model = editor.getModel();
  if (!model) return;

  const markers = findMisspelledWords(value, language, spellchecker).map(({ start, end }) => {
    const position = model.getPositionAt(start);
    const endPosition = model.getPositionAt(end);
    const word = value.slice(start, end);
    const suggestions = getSpellingSuggestions(word, spellchecker).slice(0, 3);

    return {
      severity: monaco.MarkerSeverity.Warning,
      message: suggestions.length
        ? `Possible misspelling. Suggestions: ${suggestions.join(", ")}`
        : "Possible misspelling.",
      source: "Spellcheck",
      startLineNumber: position.lineNumber,
      startColumn: position.column,
      endLineNumber: endPosition.lineNumber,
      endColumn: endPosition.column,
    };
  });

  monaco.editor.setModelMarkers(model, "source-spelling", markers);
}

export default function MonacoCode({
  value,
  language,
  path,
  onChange,
  readOnly = false,
  formatError = null,
  diagnostics = [],
  spellcheck = false,
  onCursorPositionChange,
}: {
  value: string;
  language: "html" | "css" | "markdown" | "json";
  path?: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  formatError?: FormatDiagnostic;
  diagnostics?: SourceDiagnostic[];
  spellcheck?: boolean;
  onCursorPositionChange?: (offset: number | null) => void;
}) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const cursorChangeRef = useRef(onCursorPositionChange);
  cursorChangeRef.current = onCursorPositionChange;
  const [spellcheckError, setSpellcheckError] = useState<string | null>(null);
  const [editorReady, setEditorReady] = useState(false);
  useEffect(() => {
    const editor = editorRef.current;
    if (editor) applyFormatMarker(editor, formatError);
  }, [formatError, value]);

  useEffect(() => {
    const editor = editorRef.current;
    if (editor) applySourceDiagnostics(editor, diagnostics);
  }, [diagnostics, value, editorReady]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const reportPosition = () => {
      const model = editor.getModel();
      const position = editor.getPosition();
      cursorChangeRef.current?.(model && position ? model.getOffsetAt(position) : null);
    };
    const cursorSubscription = editor.onDidChangeCursorSelection(reportPosition);
    const focusSubscription = editor.onDidFocusEditorText(reportPosition);
    return () => {
      cursorSubscription.dispose();
      focusSubscription.dispose();
    };
  }, [editorReady]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const model = editor.getModel();
    if (!model) return;

    if (!spellcheck || language === "json") {
      monaco.editor.setModelMarkers(model, "source-spelling", []);
      setSpellcheckError(null);
      return;
    }

    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    monaco.editor.setModelMarkers(model, "source-spelling", []);
    setSpellcheckError(null);
    void loadSpellchecker().then(
      (spellchecker) => {
        if (!active) return;
        timeout = setTimeout(() => {
          if (!active) return;
          try {
            applySpellcheckMarkers(editor, value, language, spellchecker);
          } catch (error) {
            monaco.editor.setModelMarkers(model, "source-spelling", []);
            setSpellcheckError(
              error instanceof Error ? error.message : "Spellchecking could not be completed.",
            );
          }
        }, 250);
      },
      (error: unknown) => {
        if (!active) return;
        setSpellcheckError(
          error instanceof Error ? error.message : "The English dictionary could not be loaded.",
        );
      },
    );

    return () => {
      active = false;
      if (timeout) clearTimeout(timeout);
    };
  }, [editorReady, language, spellcheck, value]);

  useEffect(() => {
    if (!editorReady || !spellcheck || language === "json") return;

    let active = true;
    let registration: monaco.IDisposable | undefined;
    let codeActionRegistration: monaco.IDisposable | undefined;
    const editor = editorRef.current;
    if (!editor) return;

    void loadSpellchecker().then(
      (spellchecker) => {
        if (!active) return;
        registration = monaco.languages.registerCompletionItemProvider(language, {
          provideCompletionItems(model, position) {
            if (model !== editor.getModel()) return { suggestions: [] };

            const issue = findMisspelledWordAtOffset(
              model.getValue(),
              language,
              model.getOffsetAt(position),
              spellchecker,
            );
            if (!issue) return { suggestions: [] };

            const start = model.getPositionAt(issue.start);
            const end = model.getPositionAt(issue.end);
            const range = {
              startLineNumber: start.lineNumber,
              startColumn: start.column,
              endLineNumber: end.lineNumber,
              endColumn: end.column,
            };

            return {
              suggestions: getSpellingSuggestions(issue.word, spellchecker)
                .slice(0, 10)
                .map((suggestion, index) => ({
                  label: suggestion,
                  kind: monaco.languages.CompletionItemKind.Text,
                  filterText: issue.word,
                  sortText: `${String(index).padStart(3, "0")}_${suggestion}`,
                  insertText: suggestion,
                  range,
                })),
            };
          },
        });
        codeActionRegistration = monaco.languages.registerCodeActionProvider(
          language,
          {
            provideCodeActions(model, requestedRange, context) {
              if (model !== editor.getModel()) return { actions: [], dispose() {} };

              const issue = findMisspelledWordAtOffset(
                model.getValue(),
                language,
                model.getOffsetAt(requestedRange.getStartPosition()),
                spellchecker,
              );
              if (!issue) return { actions: [], dispose() {} };

              const start = model.getPositionAt(issue.start);
              const end = model.getPositionAt(issue.end);
              const range = {
                startLineNumber: start.lineNumber,
                startColumn: start.column,
                endLineNumber: end.lineNumber,
                endColumn: end.column,
              };
              const diagnostics = context.markers.filter(
                (marker) =>
                  marker.source === "Spellcheck" &&
                  marker.startLineNumber === start.lineNumber &&
                  marker.startColumn === start.column,
              );

              return {
                actions: getSpellingSuggestions(issue.word, spellchecker).map(
                  (suggestion, index) => ({
                    title: suggestion,
                    kind: "quickfix" as const,
                    isPreferred: index === 0,
                    diagnostics,
                    edit: {
                      edits: [
                        {
                          resource: model.uri,
                          versionId: model.getVersionId(),
                          textEdit: { range, text: suggestion },
                        },
                      ],
                    },
                  }),
                ),
                dispose() {},
              };
            },
          },
          { providedCodeActionKinds: ["quickfix"] },
        );
      },
      (error: unknown) => {
        if (!active) return;
        setSpellcheckError(
          error instanceof Error ? error.message : "The English dictionary could not be loaded.",
        );
      },
    );

    return () => {
      active = false;
      registration?.dispose();
      codeActionRegistration?.dispose();
    };
  }, [editorReady, language, spellcheck]);

  return (
    <div style={{ height: "100%", position: "relative" }}>
      <Editor
        height="100%"
        path={path}
        language={language}
        theme={exampleTheme}
        value={value}
        onMount={(editor) => {
          editorRef.current = editor;
          setEditorReady(true);
          applyFormatMarker(editor, formatError);
        }}
        onChange={(next) => {
          if (readOnly) return;
          // Commit the controlled value before another keystroke reaches Monaco.
          flushSync(() => onChange(next ?? ""));
        }}
        options={{
          readOnly,
          automaticLayout: true,
          fixedOverflowWidgets: true,
          hover: { above: false },
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: "on",
          wordWrap: "on",
          quickSuggestions: spellcheck
            ? { other: true, comments: true, strings: true }
            : true,
          scrollBeyondLastLine: false,
          tabSize: 2,
          padding: { top: 12, bottom: 12 },
          scrollbar: {
            verticalScrollbarSize: 9,
            horizontalScrollbarSize: 9,
            alwaysConsumeMouseWheel: false,
          },
        }}
      />
      {spellcheckError && (
        <div
          role="alert"
          style={{
            position: "absolute",
            right: 12,
            bottom: 8,
            left: 12,
            padding: "6px 10px",
            border: "1px solid #a34a4a",
            borderRadius: 4,
            background: "#351b20",
            color: "#ffd6d6",
            fontSize: 12,
          }}
        >
          Spellcheck unavailable: {spellcheckError}
        </div>
      )}
    </div>
  );
}
