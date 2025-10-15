import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get notes for a specific module or all notes for user's classes
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const moduleId = searchParams.get('moduleId');
    const noteType = searchParams.get('type'); // 'easy' or 'exam_ready'
    const limit = parseInt(searchParams.get('limit')) || 20;

    let query;
    let params = [userId];

    if (moduleId) {
      // Get notes for a specific module
      query = `
        SELECT 
          n.id,
          n.title,
          n.content,
          n.note_type,
          n.file_url,
          n.is_from_teacher,
          n.is_from_topper,
          n.year_uploaded,
          n.created_at,
          n.updated_at,
          u.name as uploaded_by_name,
          m.name as module_name,
          c.name as class_name
        FROM notes n
        JOIN modules m ON n.module_id = m.id
        JOIN classes c ON m.class_id = c.id
        JOIN class_members cm ON c.id = cm.class_id
        LEFT JOIN auth_users u ON n.uploaded_by = u.id
        WHERE cm.user_id = $1 AND n.module_id = $2
      `;
      params.push(moduleId);
    } else {
      // Get all notes for user's classes
      query = `
        SELECT 
          n.id,
          n.title,
          n.content,
          n.note_type,
          n.file_url,
          n.is_from_teacher,
          n.is_from_topper,
          n.year_uploaded,
          n.created_at,
          n.updated_at,
          u.name as uploaded_by_name,
          m.name as module_name,
          c.name as class_name
        FROM notes n
        JOIN modules m ON n.module_id = m.id
        JOIN classes c ON m.class_id = c.id
        JOIN class_members cm ON c.id = cm.class_id
        LEFT JOIN auth_users u ON n.uploaded_by = u.id
        WHERE cm.user_id = $1
      `;
    }

    // Add note type filter if specified
    if (noteType && (noteType === 'easy' || noteType === 'exam_ready')) {
      query += ` AND n.note_type = $${params.length + 1}`;
      params.push(noteType);
    }

    query += ` ORDER BY n.created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    const notes = await sql(query, params);

    return Response.json({ notes });
  } catch (error) {
    console.error("GET /api/notes error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create a new note
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { 
      moduleId, 
      title, 
      content, 
      noteType = 'easy', 
      fileUrl, 
      isFromTeacher = false, 
      isFromTopper = false,
      yearUploaded 
    } = body;

    // Validate required fields
    if (!moduleId || !title || !content) {
      return Response.json({ 
        error: "Module ID, title, and content are required" 
      }, { status: 400 });
    }

    if (!['easy', 'exam_ready'].includes(noteType)) {
      return Response.json({ 
        error: "Note type must be 'easy' or 'exam_ready'" 
      }, { status: 400 });
    }

    // Verify user has access to the module
    const moduleAccess = await sql`
      SELECT m.id
      FROM modules m
      JOIN classes c ON m.class_id = c.id
      JOIN class_members cm ON c.id = cm.class_id
      WHERE m.id = ${moduleId} AND cm.user_id = ${userId}
      LIMIT 1
    `;

    if (moduleAccess.length === 0) {
      return Response.json({ 
        error: "You don't have access to this module" 
      }, { status: 403 });
    }

    // Create the note
    const newNote = await sql`
      INSERT INTO notes (
        module_id, 
        title, 
        content, 
        note_type, 
        uploaded_by, 
        file_url, 
        is_from_teacher, 
        is_from_topper,
        year_uploaded
      )
      VALUES (
        ${moduleId}, 
        ${title.trim()}, 
        ${content.trim()}, 
        ${noteType}, 
        ${userId}, 
        ${fileUrl || null}, 
        ${isFromTeacher}, 
        ${isFromTopper},
        ${yearUploaded || new Date().getFullYear()}
      )
      RETURNING id, title, content, note_type, file_url, is_from_teacher, is_from_topper, year_uploaded, created_at
    `;

    if (newNote.length === 0) {
      return Response.json({ error: "Failed to create note" }, { status: 500 });
    }

    return Response.json({ 
      note: newNote[0],
      message: "Note created successfully" 
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/notes error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}