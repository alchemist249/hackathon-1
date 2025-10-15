import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get tutoring requests for user's classes
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'open';
    const requestType = searchParams.get('type');

    let query = `
      SELECT 
        tr.id,
        tr.title,
        tr.description,
        tr.request_type,
        tr.offered_amount,
        tr.status,
        tr.due_date,
        tr.created_at,
        tr.completed_at,
        c.name as class_name,
        m.name as module_name,
        requester.name as requested_by_name,
        tutor.name as tutor_name,
        CASE WHEN tr.requested_by = $1 THEN true ELSE false END as is_mine
      FROM tutoring_requests tr
      JOIN classes c ON tr.class_id = c.id
      JOIN class_members cm ON c.id = cm.class_id
      LEFT JOIN modules m ON tr.module_id = m.id
      LEFT JOIN auth_users requester ON tr.requested_by = requester.id
      LEFT JOIN auth_users tutor ON tr.tutor_id = tutor.id
      WHERE cm.user_id = $1
    `;

    let params = [userId];
    let paramCount = 1;

    if (status && status !== 'all') {
      query += ` AND tr.status = $${++paramCount}`;
      params.push(status);
    }

    if (requestType && ['doubt', 'assignment'].includes(requestType)) {
      query += ` AND tr.request_type = $${++paramCount}`;
      params.push(requestType);
    }

    query += ` ORDER BY tr.created_at DESC`;

    const requests = await sql(query, params);

    return Response.json({ requests });
  } catch (error) {
    console.error("GET /api/tutoring error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create a new tutoring request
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
      requestType = 'doubt',
      offeredAmount,
      dueDate
    } = body;

    if (!classId || !title || !description) {
      return Response.json({ 
        error: "Class ID, title, and description are required" 
      }, { status: 400 });
    }

    if (!['doubt', 'assignment'].includes(requestType)) {
      return Response.json({ 
        error: "Request type must be 'doubt' or 'assignment'" 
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

    // Create the tutoring request
    const newRequest = await sql`
      INSERT INTO tutoring_requests (
        class_id,
        module_id,
        requested_by,
        title,
        description,
        request_type,
        offered_amount,
        due_date
      )
      VALUES (
        ${parseInt(classId)},
        ${moduleId ? parseInt(moduleId) : null},
        ${userId},
        ${title.trim()},
        ${description.trim()},
        ${requestType},
        ${offeredAmount ? parseFloat(offeredAmount) : null},
        ${dueDate || null}
      )
      RETURNING id, title, description, request_type, offered_amount, status, due_date, created_at
    `;

    if (newRequest.length === 0) {
      return Response.json({ error: "Failed to create tutoring request" }, { status: 500 });
    }

    return Response.json({ 
      request: newRequest[0],
      message: "Tutoring request created successfully" 
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tutoring error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Update tutoring request (accept, complete, cancel)
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { requestId, action } = body;

    if (!requestId || !action) {
      return Response.json({ 
        error: "Request ID and action are required" 
      }, { status: 400 });
    }

    if (!['accept', 'complete', 'cancel'].includes(action)) {
      return Response.json({ 
        error: "Action must be 'accept', 'complete', or 'cancel'" 
      }, { status: 400 });
    }

    // Get the tutoring request
    const tutoringRequest = await sql`
      SELECT tr.*, cm.user_id
      FROM tutoring_requests tr
      JOIN class_members cm ON tr.class_id = cm.class_id
      WHERE tr.id = ${parseInt(requestId)} AND cm.user_id = ${userId}
      LIMIT 1
    `;

    if (tutoringRequest.length === 0) {
      return Response.json({ 
        error: "Tutoring request not found or access denied" 
      }, { status: 404 });
    }

    const req = tutoringRequest[0];
    let updateData = {};

    switch (action) {
      case 'accept':
        if (req.status !== 'open') {
          return Response.json({ 
            error: "Can only accept open requests" 
          }, { status: 400 });
        }
        if (req.requested_by === userId) {
          return Response.json({ 
            error: "Cannot accept your own request" 
          }, { status: 400 });
        }
        updateData = { status: 'accepted', tutor_id: userId };
        break;

      case 'complete':
        if (req.status !== 'accepted') {
          return Response.json({ 
            error: "Can only complete accepted requests" 
          }, { status: 400 });
        }
        if (req.tutor_id !== userId) {
          return Response.json({ 
            error: "Only the assigned tutor can complete this request" 
          }, { status: 403 });
        }
        updateData = { status: 'completed', completed_at: 'NOW()' };
        break;

      case 'cancel':
        if (!['open', 'accepted'].includes(req.status)) {
          return Response.json({ 
            error: "Can only cancel open or accepted requests" 
          }, { status: 400 });
        }
        if (req.requested_by !== userId) {
          return Response.json({ 
            error: "Only the requester can cancel this request" 
          }, { status: 403 });
        }
        updateData = { status: 'cancelled' };
        break;
    }

    // Update the request
    const setClauses = Object.keys(updateData).map((key, index) => 
      key === 'completed_at' ? `${key} = NOW()` : `${key} = $${index + 1}`
    );
    const values = Object.values(updateData).filter(value => value !== 'NOW()');

    const updateQuery = `
      UPDATE tutoring_requests 
      SET ${setClauses.join(', ')}
      WHERE id = $${values.length + 1}
      RETURNING *
    `;

    const updatedRequest = await sql(updateQuery, [...values, parseInt(requestId)]);

    return Response.json({ 
      request: updatedRequest[0],
      message: `Request ${action}ed successfully` 
    }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/tutoring error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}