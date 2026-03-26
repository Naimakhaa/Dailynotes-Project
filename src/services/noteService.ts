const FILE_NAME = "notes.json";

export type Note = {
  id: number;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export async function getNotes(): Promise<Note[]> {
  const file = Bun.file(FILE_NAME);

  if (!(await file.exists())) {
    await Bun.write(FILE_NAME, JSON.stringify([], null, 2));
    return [];
  }

  const text = await file.text();

  if (!text.trim()) {
    return [];
  }

  try {
    return JSON.parse(text) as Note[];
  } catch {
    return [];
  }
}

export async function saveNotes(notes: Note[]): Promise<void> {
  await Bun.write(FILE_NAME, JSON.stringify(notes, null, 2));
}

export async function addNote(content: string): Promise<Note> {
  const notes = await getNotes();
  const now = new Date().toISOString();
  const lastNote = notes.at(-1);

  const newNote: Note = {
    id: lastNote ? lastNote.id + 1 : 1,
    content,
    createdAt: now,
    updatedAt: now,
  };

  notes.push(newNote);
  await saveNotes(notes);
  return newNote;
}

export async function updateNote(
  number: number,
  newContent: string
): Promise<Note | null> {
  const notes = await getNotes();

  if (number < 1 || number > notes.length) {
    return null;
  }

  const note = notes.at(number - 1);

  if (!note) {
    return null;
  }

  note.content = newContent;
  note.updatedAt = new Date().toISOString();

  await saveNotes(notes);
  return note;
}

export async function deleteNote(number: number): Promise<Note | null> {
  const notes = await getNotes();

  if (number < 1 || number > notes.length) {
    return null;
  }

  const deletedNote = notes.at(number - 1);

  if (!deletedNote) {
    return null;
  }

  notes.splice(number - 1, 1);
  await saveNotes(notes);

  return deletedNote;
}