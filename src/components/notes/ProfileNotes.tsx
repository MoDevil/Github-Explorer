"use client";

import { NoteEditor } from "@/components/notes/NoteEditor";

interface ProfileNotesProps {
  username: string;
}

export function ProfileNotes({ username }: ProfileNotesProps) {
  return (
    <NoteEditor
      noteKey={`user_${username}`}
      label={`notes for ${username}`}
    />
  );
}
