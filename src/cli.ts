import { addNote, deleteNote, getNotes, updateNote } from "./services/noteService";

async function readNotesCLI() {
  const notes = await getNotes();

  if (notes.length === 0) {
    console.log("📭 Belum ada catatan");
    return;
  }

  console.log("\n--- DAFTAR CATATAN ---");
  notes.forEach((note, index) => {
    console.log(`${index + 1}. ${note.content}`);
  });
}

const command = Bun.argv[2];
const value = Bun.argv[3];
const extra = Bun.argv[4];

if (command === "list" || command === "view") {
  await readNotesCLI();
} else if (command === "delete") {
  if (!value) {
    console.log('⚠️ Contoh: bun run src/cli.ts delete 1');
  } else {
    const num = parseInt(value);
    if (isNaN(num)) {
      console.log("❌ Nomor harus berupa angka");
    } else {
      const deleted = await deleteNote(num);
      if (!deleted) console.log("❌ Nomor catatan tidak valid");
      else console.log("🗑️ Catatan berhasil dihapus");
      await readNotesCLI();
    }
  }
} else if (command === "update") {
  if (!value || !extra) {
    console.log('⚠️ Contoh: bun run src/cli.ts update 1 "isi baru"');
  } else {
    const num = parseInt(value);
    if (isNaN(num)) {
      console.log("❌ Nomor harus berupa angka");
    } else {
      const updated = await updateNote(num, extra);
      if (!updated) console.log("❌ Nomor catatan tidak valid");
      else console.log("✏️ Catatan berhasil diperbarui");
      await readNotesCLI();
    }
  }
} else if (command) {
  await addNote(command);
  console.log("✅ Catatan berhasil ditambahkan");
  await readNotesCLI();
} else {
  console.log("📝 DAILY NOTES CLI");
  console.log("Perintah:");
  console.log('  Tambah : bun run src/cli.ts "isi catatan"');
  console.log("  Lihat  : bun run src/cli.ts list");
  console.log('  Edit   : bun run src/cli.ts update [nomor] "isi baru"');
  console.log("  Hapus  : bun run src/cli.ts delete [nomor]");
}