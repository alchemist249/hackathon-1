import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Join a class using invite code
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { inviteCode } = body;

    if (!inviteCode || typeof inviteCode !== "string" || inviteCode.trim().length === 0) {
      return Response.json({ error: "Invite code is required" }, { status: 400 });
    }

    // Find the class by invite code
    const classResult = await sql`
      SELECT id, name, description, invite_code, created_by
      FROM classes
      WHERE invite_code = ${inviteCode.trim().toUpperCase()}
      LIMIT 1
    `;

    if (classResult.length === 0) {
      return Response.json({ error: "Invalid invite code" }, { status: 404 });
    }

    const classData = classResult[0];

    // Check if user is already a member
    const existingMember = await sql`
      SELECT id FROM class_members
      WHERE class_id = ${classData.id} AND user_id = ${userId}
      LIMIT 1
    `;

    if (existingMember.length > 0) {
      return Response.json({ error: "You are already a member of this class" }, { status: 400 });
    }

    // Add user as a member
    await sql`
      INSERT INTO class_members (class_id, user_id, role)
      VALUES (${classData.id}, ${userId}, 'member')
    `;

    return Response.json({ 
      class: classData,
      message: "Successfully joined the class" 
    }, { status: 200 });
  } catch (error) {
    console.error("POST /api/classes/join error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}