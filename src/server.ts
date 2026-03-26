import { addNote, deleteNote, getNotes, updateNote } from "./services/noteService";

type NoteBody = {
  content?: string;
};

const server = Bun.serve({
  port: 3000,
  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const method = req.method;

    if (url.pathname === "/") {
      const file = Bun.file("public/index.html");
      return new Response(file, {
        headers: {
          "Content-Type": "text/html",
        },
      });
    }

    if (url.pathname === "/notes" && method === "GET") {
      const notes = await getNotes();

      return Response.json({
        success: true,
        data: notes,
      });
    }

    if (url.pathname === "/notes" && method === "POST") {
      const body = (await req.json()) as NoteBody;
      const content = body.content;

      if (typeof content !== "string" || content.trim() === "") {
        return Response.json(
          { success: false, message: "content wajib diisi" },
          { status: 400 }
        );
      }

      const note = await addNote(content);

      return Response.json({
        success: true,
        message: "Catatan berhasil ditambahkan",
        data: note,
      });
    }

    if (url.pathname.startsWith("/notes/") && method === "PUT") {
      const parts = url.pathname.split("/");
      const idText = parts.at(2);

      if (typeof idText !== "string" || idText.trim() === "") {
        return Response.json(
          { success: false, message: "id tidak valid" },
          { status: 400 }
        );
      }

      const id = parseInt(idText, 10);
      const body = (await req.json()) as NoteBody;
      const content = body.content;

      if (isNaN(id)) {
        return Response.json(
          { success: false, message: "id tidak valid" },
          { status: 400 }
        );
      }

      if (typeof content !== "string" || content.trim() === "") {
        return Response.json(
          { success: false, message: "content wajib diisi" },
          { status: 400 }
        );
      }

      const updated = await updateNote(id, content);

      if (!updated) {
        return Response.json(
          { success: false, message: "Catatan tidak ditemukan" },
          { status: 404 }
        );
      }

      return Response.json({
        success: true,
        message: "Catatan berhasil diperbarui",
        data: updated,
      });
    }

    if (url.pathname.startsWith("/notes/") && method === "DELETE") {
      const parts = url.pathname.split("/");
      const idText = parts.at(2);

      if (typeof idText !== "string" || idText.trim() === "") {
        return Response.json(
          { success: false, message: "id tidak valid" },
          { status: 400 }
        );
      }

      const id = parseInt(idText, 10);

      if (isNaN(id)) {
        return Response.json(
          { success: false, message: "id tidak valid" },
          { status: 400 }
        );
      }

      const deleted = await deleteNote(id);

      if (!deleted) {
        return Response.json(
          { success: false, message: "Catatan tidak ditemukan" },
          { status: 404 }
        );
      }

      return Response.json({
        success: true,
        message: "Catatan berhasil dihapus",
        data: deleted,
      });
    }

    return Response.json(
      { success: false, message: "Route tidak ditemukan" },
      { status: 404 }
    );
  },
});

console.log(`Server berjalan di http://localhost:${server.port}`);