export type NoteKey = `user_${string}` | `repo_${string}_${string}`;

export function getNote(key: NoteKey): string {
  return localStorage.getItem(key) ?? "";
}

export function saveNote(key: NoteKey, text: string): void {
  localStorage.setItem(key, text);
}

export function deleteNote(key: NoteKey): void {
  localStorage.removeItem(key);
}
