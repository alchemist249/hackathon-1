import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get mental health logs for the current user
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days')) || 30;

    // Get recent mental health logs
    const logs = await sql`
      SELECT 
        id,
        stress_level,
        study_hours_today,
        sleep_hours,
        mood,
        notes,
        logged_date,
        created_at
      FROM mental_health_logs
      WHERE user_id = ${userId}
        AND logged_date >= CURRENT_DATE - INTERVAL '${days} days'
      ORDER BY logged_date DESC
    `;

    // Calculate statistics
    let totalStress = 0;
    let totalSleep = 0;
    let totalStudy = 0;
    let moodCounts = {};
    
    logs.forEach(log => {
      if (log.stress_level) totalStress += log.stress_level;
      if (log.sleep_hours) totalSleep += log.sleep_hours;
      if (log.study_hours_today) totalStudy += log.study_hours_today;
      if (log.mood) {
        moodCounts[log.mood] = (moodCounts[log.mood] || 0) + 1;
      }
    });

    const avgStress = logs.length > 0 ? (totalStress / logs.length).toFixed(1) : 0;
    const avgSleep = logs.length > 0 ? (totalSleep / logs.length).toFixed(1) : 0;
    const avgStudy = logs.length > 0 ? (totalStudy / logs.length).toFixed(1) : 0;

    // Determine burnout risk
    let burnoutRisk = "low";
    if (avgStress > 7 || avgSleep < 6 || avgStudy > 10) {
      burnoutRisk = "high";
    } else if (avgStress > 5 || avgSleep < 7 || avgStudy > 8) {
      burnoutRisk = "medium";
    }

    // Get most common mood
    const mostCommonMood = Object.keys(moodCounts).reduce((a, b) => 
      moodCounts[a] > moodCounts[b] ? a : b, "okay"
    );

    // Get today's log
    const todayLog = await sql`
      SELECT *
      FROM mental_health_logs
      WHERE user_id = ${userId} AND logged_date = CURRENT_DATE
      LIMIT 1
    `;

    const summary = {
      currentStressLevel: todayLog.length > 0 ? todayLog[0].stress_level : null,
      weeklyAverage: avgStress,
      avgSleepHours: avgSleep,
      avgStudyHours: avgStudy,
      mood: todayLog.length > 0 ? todayLog[0].mood : mostCommonMood,
      burnoutRisk,
      lastLoggedDate: logs.length > 0 ? logs[0].logged_date : null,
      totalLogs: logs.length
    };

    return Response.json({ logs, summary });
  } catch (error) {
    console.error("GET /api/mental-health error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create or update a mental health log
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { 
      stressLevel, 
      studyHours, 
      sleepHours, 
      mood, 
      notes,
      loggedDate = new Date().toISOString().split('T')[0] // Today's date
    } = body;

    // Validate stress level
    if (stressLevel && (stressLevel < 1 || stressLevel > 10)) {
      return Response.json({ 
        error: "Stress level must be between 1 and 10" 
      }, { status: 400 });
    }

    // Validate mood
    const validMoods = ['excellent', 'good', 'okay', 'stressed', 'overwhelmed'];
    if (mood && !validMoods.includes(mood)) {
      return Response.json({ 
        error: "Invalid mood value" 
      }, { status: 400 });
    }

    // Check if log already exists for this date
    const existingLog = await sql`
      SELECT id FROM mental_health_logs
      WHERE user_id = ${userId} AND logged_date = ${loggedDate}
      LIMIT 1
    `;

    let result;
    if (existingLog.length > 0) {
      // Update existing log
      const setClauses = [];
      const values = [];
      
      if (stressLevel !== undefined) {
        setClauses.push(`stress_level = $${values.length + 1}`);
        values.push(stressLevel);
      }
      if (studyHours !== undefined) {
        setClauses.push(`study_hours_today = $${values.length + 1}`);
        values.push(studyHours);
      }
      if (sleepHours !== undefined) {
        setClauses.push(`sleep_hours = $${values.length + 1}`);
        values.push(sleepHours);
      }
      if (mood !== undefined) {
        setClauses.push(`mood = $${values.length + 1}`);
        values.push(mood);
      }
      if (notes !== undefined) {
        setClauses.push(`notes = $${values.length + 1}`);
        values.push(notes);
      }

      if (setClauses.length === 0) {
        return Response.json({ error: "No fields to update" }, { status: 400 });
      }

      const updateQuery = `
        UPDATE mental_health_logs 
        SET ${setClauses.join(', ')}
        WHERE id = $${values.length + 1}
        RETURNING *
      `;
      values.push(existingLog[0].id);

      result = await sql(updateQuery, values);
    } else {
      // Create new log
      result = await sql`
        INSERT INTO mental_health_logs (
          user_id,
          stress_level,
          study_hours_today,
          sleep_hours,
          mood,
          notes,
          logged_date
        )
        VALUES (
          ${userId},
          ${stressLevel || null},
          ${studyHours || 0},
          ${sleepHours || null},
          ${mood || null},
          ${notes || null},
          ${loggedDate}
        )
        RETURNING *
      `;
    }

    if (result.length === 0) {
      return Response.json({ error: "Failed to save mental health log" }, { status: 500 });
    }

    return Response.json({ 
      log: result[0],
      message: "Mental health log saved successfully" 
    }, { status: existingLog.length > 0 ? 200 : 201 });
  } catch (error) {
    console.error("POST /api/mental-health error:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}