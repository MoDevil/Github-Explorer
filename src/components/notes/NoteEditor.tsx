"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { deleteNote, getNote, saveNote, type NoteKey } from "@/lib/notes";

interface NoteEditorProps {
  noteKey: NoteKey;
  label: string;
}

export function NoteEditor({ noteKey, label }: NoteEditorProps) {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load on mount (or when noteKey changes)
  useEffect(() => {
    setText(getNote(noteKey));
  }, [noteKey]);

  const persistNote = useCallback(
    (value: string) => {
      if (value.trim()) {
        saveNote(noteKey, value);
      } else {
        deleteNote(noteKey);
      }

      setSaved(true);

      if (savedTimerRef.current !== null) {
        clearTimeout(savedTimerRef.current);
      }
      savedTimerRef.current = setTimeout(() => {
        setSaved(false);
        savedTimerRef.current = null;
      }, 2000);
    },
    [noteKey],
  );

  function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = event.target.value;
    setText(value);

    if (debounceRef.current !== null) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      persistNote(value);
      debounceRef.current = null;
    }, 800);
  }

  function handleClear() {
    setText("");
    deleteNote(noteKey);
    setSaved(false);
    if (debounceRef.current !== null) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    if (savedTimerRef.current !== null) {
      clearTimeout(savedTimerRef.current);
      savedTimerRef.current = null;
    }
  }

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) clearTimeout(debounceRef.current);
      if (savedTimerRef.current !== null) clearTimeout(savedTimerRef.current);
    };
  }, []);

  return (
    <div className="mt-3 rounded-lg border border-gray-800 bg-gray-950 p-4">
      <p className="mb-2 text-xs font-medium text-gray-400">{label}</p>
      <textarea
        className="w-full resize-none rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white outline-none placeholder:text-gray-600 focus:border-gray-600"
        onChange={handleChange}
        placeholder="add a note…"
        rows={3}
        value={text}
      />
      <div className="mt-1.5 flex items-center gap-3">
        <span
          className={`text-xs text-green-400 transition-opacity duration-300 ${saved ? "opacity-100" : "opacity-0"}`}
        >
          saved ✓
        </span>
        {text.trim() && (
          <button
            className="text-xs text-gray-500 transition hover:text-red-400"
            onClick={handleClear}
            type="button"
          >
            clear note
          </button>
        )}
      </div>
    </div>
  );
}
