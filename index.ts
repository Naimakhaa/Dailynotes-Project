const FILE_NAME = "notes.json";

export interface Note {
  id: number;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

async function getNotes(): Promise<Note[]> {
  const file = Bun.file(FILE_NAME);

  if (!(await file.exists())) {
    await Bun.write(FILE_NAME, JSON.stringify([], null, 2));
    return [];
  }

  const text = await file.text();

  if (!text.trim()) return [];

  try {
    return JSON.parse(text) as Note[];
  } catch {
    console.log("❌ Format notes.json tidak valid");
    return [];
  }
}

async function saveNotes(notes: Note[]) {
  await Bun.write(FILE_NAME, JSON.stringify(notes, null, 2));
}

async function addNote(content: string) {
  const notes = await getNotes();
  const now = new Date().toISOString();

  const lastNote = notes[notes.length - 1];

  const newNote: Note = {
    id: lastNote ? lastNote.id + 1 : 1,
    content,
    createdAt: now,
    updatedAt: now,
  };

  notes.push(newNote);
  await saveNotes(notes);
  console.log("✅ Catatan berhasil ditambahkan");
}

async function readNotes() {
  const notes = await getNotes();

  if (notes.length === 0) {
    console.log("📭 Belum ada catatan");
    return;
  }

  console.log("\n--- DAFTAR CATATAN ---");
  notes.forEach((note, index) => {
    console.log(
      `${index + 1}. [ID: ${note.id}] ${note.content} | dibuat: ${note.createdAt} | diupdate: ${note.updatedAt}`
    );
  });
}

async function updateNote(number: number, newContent: string) {
  const notes = await getNotes();

  if (number < 1 || number > notes.length) {
    console.log("❌ Nomor catatan tidak valid");
    return;
  }

  const note = notes[number - 1];

  if (!note) {
    console.log("❌ Catatan tidak ditemukan");
    return;
  }

  note.content = newContent;
  note.updatedAt = new Date().toISOString();

  await saveNotes(notes);
  console.log("✏️ Catatan berhasil diperbarui");
}

async function deleteNote(number: number) {
  const notes = await getNotes();

  if (number < 1 || number > notes.length) {
    console.log("❌ Nomor catatan tidak valid");
    return;
  }

  const removed = notes.splice(number - 1, 1);
  const deletedNote = removed[0];

  if (!deletedNote) {
    console.log("❌ Catatan tidak ditemukan");
    return;
  }

  await saveNotes(notes);
  console.log(`🗑️ Catatan dihapus: ${deletedNote.content}`);
}

const command = Bun.argv[2];
const value = Bun.argv[3];
const extra = Bun.argv[4];

if (command === "list" || command === "view") {
  await readNotes();
} else if (command === "delete") {
  if (!value) {
    console.log('⚠️ Contoh: bun run index.ts delete 1');
  } else {
    const num = parseInt(value);
    if (isNaN(num)) {
      console.log("❌ Nomor harus berupa angka");
    } else {
      await deleteNote(num);
      await readNotes();
    }
  }
} else if (command === "update") {
  if (!value || !extra) {
    console.log('⚠️ Contoh: bun run index.ts update 1 "isi baru"');
  } else {
    const num = parseInt(value);
    if (isNaN(num)) {
      console.log("❌ Nomor harus berupa angka");
    } else {
      await updateNote(num, extra);
      await readNotes();
    }
  }
} else if (command) {
  await addNote(command);
  await readNotes();
} else {
  console.log("📝 DAILY NOTES JSON - CLI");
  console.log("Perintah:");
  console.log('  Tambah : bun run index.ts "isi catatan"');
  console.log("  Lihat  : bun run index.ts list");
  console.log('  Edit   : bun run index.ts update [nomor] "isi baru"');
  console.log("  Hapus  : bun run index.ts delete [nomor]");
}