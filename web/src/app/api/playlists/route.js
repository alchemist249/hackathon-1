import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get study playlists for user's classes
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
        sp.id,
        sp.title,
        sp.description,
        sp.spotify_url,
        sp.upvotes,
        sp.downvotes,
        sp.created_at,
        c.name as class_name,
        u.name as created_by_name,
        CASE 
          WHEN pv.vote_type = 'upvote' THEN 'upvote'
          WHEN pv.vote_type = 'downvote' THEN 'downvote'
          ELSE null
        END as user_vote,
        (sp.upvotes - sp.downvotes) as score
      FROM study_playlists sp
      JOIN classes c ON sp.class_id = c.id
      JOIN class_members cm ON c.id = cm.class_id
      LEFT JOIN auth_users u ON sp.created_by = u.id
      LEFT JOIN playlist_votes pv ON sp.id = pv.playlist_id AND pv.user_id = $1
      WHERE cm.user_id = $1
    `;

    let params = [userId];

    if (classId) {
      query += ` AND c.id = $2`;
      params.push(parseInt(classId));
    }

    query += ` ORDER BY (sp.upvotes - sp.downvotes) DESC, sp.created_at DESC`;

    const playlists = await sql(query, params);

    return Response.json({ playlists });
  } catch (error) {
    console.error("GET /api/playlists error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create a new study playlist
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { classId, title, description, spotifyUrl } = body;

    if (!classId || !title || !spotifyUrl) {
      return Response.json({ 
        error: "Class ID, title, and Spotify URL are required" 
      }, { status: 400 });
    }

    // Basic Spotify URL validation
    if (!spotifyUrl.includes('spotify.com/playlist/') && !spotifyUrl.includes('open.spotify.com')) {
      return Response.json({ 
        error: "Please provide a valid Spotify playlist URL" 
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

    // Create the playlist
    const newPlaylist = await sql`
      INSERT INTO study_playlists (
        class_id,
        created_by,
        title,
        description,
        spotify_url
      )
      VALUES (
        ${parseInt(classId)},
        ${userId},
        ${title.trim()},
        ${description || null},
        ${spotifyUrl.trim()}
      )
      RETURNING id, title, description, spotify_url, upvotes, downvotes, created_at
    `;

    if (newPlaylist.length === 0) {
      return Response.json({ error: "Failed to create playlist" }, { status: 500 });
    }

    return Response.json({ 
      playlist: newPlaylist[0],
      message: "Study playlist created successfully" 
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/playlists error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}