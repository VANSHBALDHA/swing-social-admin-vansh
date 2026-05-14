import { NextResponse } from 'next/server'
import { Pool } from 'pg'

export const dynamic = 'force-dynamic'

const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432,
});

// Fetch scraped events (all or single)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const eventId = searchParams.get('id');
    const sSearch = (searchParams.get('search') ?? '');
    var sPage = parseInt(searchParams.get('page') || '1', 10);
    const sSize = (Number(searchParams.get('size') ?? 10));

    if (eventId) {
      const eventQuery = `SELECT * FROM public."Partner_Events" WHERE id = $1`;
      const eventValues = [eventId];
      const eventResult = await pool.query(eventQuery, eventValues);

      if (eventResult.rows.length === 0) {
        return NextResponse.json(
          { error: `No event found with ID ${eventId}` },
          { status: 404 }
        );
      }

      const event = eventResult.rows[0];
      return NextResponse.json({ event });
    }

    sPage = sPage + 1; // 0-indexed from frontend usually to 1-indexed for offset calculation 
    // wait, in the other route they did sPage = sPage + 1, and offset = (sPage - 1) * sSize.
    // If frontend sends 0, sPage=1, offset=0. If frontend sends 1, sPage=2, offset=10. This matches.
    
    if (sPage < 1 || sSize < 1) {
      return NextResponse.json(
        { error: 'Invalid pagination parameters. Page and size must be greater than 0.' },
        { status: 400 }
      );
    }

    const offset = (sPage - 1) * sSize;

    let query = `SELECT * FROM public."Partner_Events"`;
    let countQuery = `SELECT COUNT(*) AS total FROM public."Partner_Events"`;
    const conditions: string[] = [];
    const values: any[] = [];

    if (sSearch) {
      conditions.push(`("seo_title" ILIKE $${values.length + 1} OR "original_title" ILIKE $${values.length + 1} OR "producer" ILIKE $${values.length + 1} OR "location_name" ILIKE $${values.length + 1})`);
      values.push(`%${sSearch}%`);
    }

    if (conditions.length > 0) {
      const whereClause = ` WHERE ` + conditions.join(' AND ');
      query += whereClause;
      countQuery += whereClause;
    }

    query += ` ORDER BY id DESC OFFSET $${values.length + 1} LIMIT $${values.length + 2}`;
    values.push(offset, sSize);

    const eventsResult = await pool.query(query, values);
    const countResult = await pool.query(countQuery, values.slice(0, -2)); // Remove offset and limit
    const totalCount = parseInt(countResult.rows[0]?.total, 10) || 0;

    return NextResponse.json({
      totalCount,
      currentPage: sPage,
      totalPages: Math.ceil(totalCount / sSize),
      events: eventsResult.rows,
    });
  } catch (error) {
    console.error('Database query failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Delete an event
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get('id');

    if (!eventId) {
      return NextResponse.json(
        { error: 'Event ID is required for deletion.' },
        { status: 400 }
      );
    }

    const deleteQuery = `DELETE FROM public."Partner_Events" WHERE id = $1`;
    const result = await pool.query(deleteQuery, [eventId]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: `No event found with ID ${eventId}` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: `Event with ID ${eventId} deleted successfully.` },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to delete event:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Update an event
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      id, seo_title, seo_description, event_date, producer, location_name,
      original_title, original_description, detail_url, source_id, popup_data
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Event ID required to update event.' },
        { status: 400 }
      );
    }

    const updateQuery = `
      UPDATE public."Partner_Events" 
      SET seo_title = $1, 
          seo_description = $2, 
          event_date = $3, 
          producer = $4, 
          location_name = $5,
          original_title = $6,
          original_description = $7,
          detail_url = $8,
          source_id = $9,
          popup_data = $10::jsonb
      WHERE id = $11
    `;
    
    // We parse popup_data if it's a string, or just pass it directly if it's an object/valid json string
    // The driver will handle it, but we can just use JSON.stringify if it's an object, or pass as string
    const popupDataValue = typeof popup_data === 'object' ? JSON.stringify(popup_data) : (popup_data || null);

    const result = await pool.query(updateQuery, [
      seo_title, seo_description, event_date, producer, location_name,
      original_title, original_description, detail_url, source_id, popupDataValue, id
    ]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: `Failed to update event or no event found with ID ${id}` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: `Event successfully updated.` },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to update event:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
