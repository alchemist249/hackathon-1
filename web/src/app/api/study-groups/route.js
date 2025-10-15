import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get study groups for user's classes
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');

    let query = `
      SELECT 
        sg.id,
        sg.title,
        sg.description,
        sg.meeting_type,
        sg.max_participants,
        sg.scheduled_at,
        sg.location,
        sg.is_active,
        sg.created_at,
        c.name as class_name,
        m.name as module_name,
        u.name as created_by_name,
        COUNT(sgp.id) as current_participants,
        CASE WHEN sgp_user.user_id IS NOT NULL THEN true ELSE false END as is_joined
      FROM study_groups sg
      JOIN classes c ON sg.class_id = c.id
      JOIN class_members cm ON c.id = cm.class_id
      LEFT JOIN modules m ON sg.module_id = m.id
      LEFT JOIN auth_users u ON sg.created_by = u.id
      LEFT JOIN study_group_participants sgp ON sg.id = sgp.study_group_id
      LEFT JOIN study_group_participants sgp_user ON sg.id = sgp_user.study_group_id AND sgp_user.user_id = $1
      WHERE cm.user_id = $1 AND sg.is_active = true
    `;

    let params = [userId];

    if (classId) {
      query += ` AND c.id = $2`;
      params.push(parseInt(classId));
    }

    query += `
      GROUP BY sg.id, c.name, m.name, u.name, sgp_user.user_id
      ORDER BY sg.scheduled_at ASC NULLS LAST, sg.created_at DESC
    `;

    const studyGroups = await sql(query, params);

    return Response.json({ studyGroups });
  } catch (error) {
    console.error("GET /api/study-groups error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create a new study group
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const {
      classId,
      moduleId,
      title,
      description,
      meetingType = 'online',
      maxParticipants = 10,
      scheduledAt,
      location
    } = body;

    if (!classId || !title) {
      return Response.json({ 
        error: "Class ID and title are required" 
      }, { status: 400 });
    }

    if (!['online', 'campus', 'both'].includes(meetingType)) {
      return Response.json({ 
        error: "Meeting type must be 'online', 'campus', or 'both'" 
      }, { status: 400 });
    }

    // Verify user has access to the class
    const classAccess = await sql`
      SELECT c.id
      FROM classes c
      JOIN class_members cm ON c.id = cm.class_id
      WHERE c.id = ${parseInt(classId)} AND cm.user_id = ${userId}
      LIMIT 1
    `;

    if (classAccess.length === 0) {
      return Response.json({ 
        error: "You don't have access to this class" 
      }, { status: 403 });
    }

    // If moduleId is provided, verify it belongs to the class
    if (moduleId) {
      const moduleAccess = await sql`
        SELECT m.id
        FROM modules m
        WHERE m.id = ${parseInt(moduleId)} AND m.class_id = ${parseInt(classId)}
        LIMIT 1
      `;

      if (moduleAccess.length === 0) {
        return Response.json({ 
          error: "Module doesn't belong to this class" 
        }, { status: 400 });
      }
    }

    // Create the study group
    const newStudyGroup = await sql`
      INSERT INTO study_groups (
        class_id,
        module_id,
        title,
        description,
        meeting_type,
        max_participants,
        created_by,
        scheduled_at,
        location
      )
      VALUES (
        ${parseInt(classId)},
        ${moduleId ? parseInt(moduleId) : null},
        ${title.trim()},
        ${description || null},
        ${meetingType},
        ${parseInt(maxParticipants)},
        ${userId},
        ${scheduledAt || null},
        ${location || null}
      )
      RETURNING id, title, description, meeting_type, max_participants, scheduled_at, location, created_at
    `;

    if (newStudyGroup.length === 0) {
      return Response.json({ error: "Failed to create study group" }, { status: 500 });
    }

    const studyGroup = newStudyGroup[0];

    // Automatically add creator as participant
    await sql`
      INSERT INTO study_group_participants (study_group_id, user_id)
      VALUES (${studyGroup.id}, ${userId})
    `;

    return Response.json({ 
      studyGroup,
      message: "Study group created successfully" 
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/study-groups error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}