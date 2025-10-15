import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Vote on a playlist
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { playlistId, voteType } = body;

    if (!playlistId || !voteType) {
      return Response.json({ 
        error: "Playlist ID and vote type are required" 
      }, { status: 400 });
    }

    if (!['upvote', 'downvote'].includes(voteType)) {
      return Response.json({ 
        error: "Vote type must be 'upvote' or 'downvote'" 
      }, { status: 400 });
    }

    // Verify user has access to the playlist (through class membership)
    const playlistAccess = await sql`
      SELECT sp.id, sp.class_id
      FROM study_playlists sp
      JOIN class_members cm ON sp.class_id = cm.class_id
      WHERE sp.id = ${parseInt(playlistId)} AND cm.user_id = ${userId}
      LIMIT 1
    `;

    if (playlistAccess.length === 0) {
      return Response.json({ 
        error: "Playlist not found or access denied" 
      }, { status: 404 });
    }

    // Check if user has already voted
    const existingVote = await sql`
      SELECT id, vote_type
      FROM playlist_votes
      WHERE playlist_id = ${parseInt(playlistId)} AND user_id = ${userId}
      LIMIT 1
    `;

    let message;
    
    if (existingVote.length > 0) {
      if (existingVote[0].vote_type === voteType) {
        // Remove vote if same type
        await sql`
          DELETE FROM playlist_votes
          WHERE id = ${existingVote[0].id}
        `;
        message = "Vote removed";
      } else {
        // Update vote if different type
        await sql`
          UPDATE playlist_votes
          SET vote_type = ${voteType}
          WHERE id = ${existingVote[0].id}
        `;
        message = "Vote updated";
      }
    } else {
      // Create new vote
      await sql`
        INSERT INTO playlist_votes (playlist_id, user_id, vote_type)
        VALUES (${parseInt(playlistId)}, ${userId}, ${voteType})
      `;
      message = "Vote added";
    }

    // Update playlist vote counts
    const voteCounts = await sql`
      SELECT 
        SUM(CASE WHEN vote_type = 'upvote' THEN 1 ELSE 0 END) as upvotes,
        SUM(CASE WHEN vote_type = 'downvote' THEN 1 ELSE 0 END) as downvotes
      FROM playlist_votes
      WHERE playlist_id = ${parseInt(playlistId)}
    `;

    const upvotes = parseInt(voteCounts[0]?.upvotes || 0);
    const downvotes = parseInt(voteCounts[0]?.downvotes || 0);

    await sql`
      UPDATE study_playlists
      SET upvotes = ${upvotes}, downvotes = ${downvotes}
      WHERE id = ${parseInt(playlistId)}
    `;

    // Get updated playlist data
    const updatedPlaylist = await sql`
      SELECT id, title, upvotes, downvotes
      FROM study_playlists
      WHERE id = ${parseInt(playlistId)}
      LIMIT 1
    `;

    return Response.json({ 
      playlist: updatedPlaylist[0],
      message 
    }, { status: 200 });
  } catch (error) {
    console.error("POST /api/playlists/vote error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}