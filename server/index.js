import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

const BOOKING_SELECT = `
  SELECT
    b.id,
    b.room_id AS roomId,
    r.name AS roomName,
    b.owner,
    b.title,
    b.date,
    b.start_time AS startTime,
    b.end_time AS endTime,
    b.status
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');

    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      return send(response, 200, db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id').all());
    }

    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      const conditions = [];
      const params = [];
      const date = url.searchParams.get('date');
      const owner = url.searchParams.get('owner');
      const status = url.searchParams.get('status');

      if (date) {
        conditions.push('b.date = ?');
        params.push(date);
      }
      if (owner) {
        conditions.push('b.owner = ?');
        params.push(owner);
      }
      if (status) {
        conditions.push('b.status = ?');
        params.push(status);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = db
        .prepare(`${BOOKING_SELECT} ${whereClause} ORDER BY b.date ASC, b.start_time ASC, b.id ASC`)
        .all(...params);
      return send(response, 200, rows);
    }

    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      let body;
      try {
        body = await readJsonBody(request);
      } catch {
        return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
      }

      const roomId = Number(body.roomId);
      const owner = typeof body.owner === 'string' ? body.owner.trim() : '';
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const date = typeof body.date === 'string' ? body.date.trim() : '';
      const startTime = typeof body.startTime === 'string' ? body.startTime.trim() : '';
      const endTime = typeof body.endTime === 'string' ? body.endTime.trim() : '';

      if (
        !Number.isInteger(roomId) ||
        roomId <= 0 ||
        !owner ||
        !title ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !/^\d{2}:\d{2}$/.test(startTime) ||
        !/^\d{2}:\d{2}$/.test(endTime) ||
        endTime <= startTime
      ) {
        return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
      }

      const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
      if (!room) {
        return send(response, 404, {error: 'Không tìm thấy phòng họp'});
      }

      const clash = db
        .prepare(
          "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?",
        )
        .get(roomId, date, endTime, startTime);
      if (clash) {
        return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
      }

      const result = db
        .prepare(
          "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')",
        )
        .run(roomId, owner, title, date, startTime, endTime);

      const created = db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(Number(result.lastInsertRowid));
      return send(response, 201, {ok: true, booking: created});
    }

    const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
      const bookingId = Number(cancelMatch[1]);
      const existing = db.prepare('SELECT id FROM bookings WHERE id = ?').get(bookingId);
      if (!existing) {
        return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
      }

      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
      const updated = db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(bookingId);
      return send(response, 200, {ok: true, booking: updated});
    }

    return send(response, 404, {error: 'Không tìm thấy'});
  } catch {
    return send(response, 500, {error: 'Đã xảy ra lỗi máy chủ'});
  }
}).listen(5191, () => console.log('API: http://localhost:5191'));
