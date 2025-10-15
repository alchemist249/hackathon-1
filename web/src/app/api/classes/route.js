import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get all classes for the current user
export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    
    // Get classes where user is a member
    const classes = await sql`
      SELECT 
        c.id,
        c.name,
        c.description,
        c.invite_code,
        c.created_by,
        c.created_at,
        cm.role,
        u.name as creator_name
      FROM classes c
      JOIN class_members cm ON c.id = cm.class_id
      LEFT JOIN auth_users u ON c.created_by = u.id
      WHERE cm.user_id = ${userId}
      ORDER BY c.created_at DESC
    `;

    return Response.json({ classes });
  } catch (error) {
    console.error("GET /api/classes error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create a new class
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { name, description } = body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return Response.json({ error: "Class name is required" }, { status: 400 });
    }

    // Generate a unique invite code
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    // Create the class
    const newClass = await sql`
      INSERT INTO classes (name, description, invite_code, created_by)
      VALUES (${name.trim()}, ${description || ""}, ${inviteCode}, ${userId})
      RETURNING id, name, description, invite_code, created_by, created_at
    `;

    if (newClass.length === 0) {
      return Response.json({ error: "Failed to create class" }, { status: 500 });
    }

    const classData = newClass[0];

    // Add the creator as an admin member
    await sql`
      INSERT INTO class_members (class_id, user_id, role)
      VALUES (${classData.id}, ${userId}, 'admin')
    `;

    return Response.json({ 
      class: classData,
      message: "Class created successfully" 
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/classes error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}