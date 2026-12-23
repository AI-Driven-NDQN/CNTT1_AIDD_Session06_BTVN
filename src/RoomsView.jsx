import {useEffect, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDateVN} from './utils/date.js';

export default function RoomsView({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_ROOMS_DATE);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      fetch('/api/rooms').then((response) => {
        if (!response.ok) throw new Error('rooms');
        return response.json();
      }),
      fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}&status=booked`).then((response) => {
        if (!response.ok) throw new Error('bookings');
        return response.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (!active) return;
        setRooms(roomsData);
        setBookings(bookingsData);
      })
      .catch(() => {
        if (active) setError('Không thể tải tình trạng phòng họp, vui lòng thử lại');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">
        Phòng họp
      </h1>

      <div className="date-filter">
        <label className="date-badge" htmlFor="rooms-date">
          Ngày: {formatDateVN(selectedDate)}
        </label>
        <input
          id="rooms-date"
          className="date-input"
          type="date"
          aria-label="Chọn ngày xem phòng họp"
          value={selectedDate}
          onChange={(event) => {
            if (event.target.value) setSelectedDate(event.target.value);
          }}
        />
      </div>

      {error && (
        <p className="feedback feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải danh sách phòng họp...</p>
      ) : rooms.length === 0 ? (
        <div className="card empty-state">Hiện chưa có phòng họp nào.</div>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((booking) => booking.roomId === room.id);
            return (
              <article key={room.id} className="card room-card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="room-slots">
                  {roomBookings.length > 0 ? (
                    roomBookings.map((booking) => (
                      <p key={booking.id} className="card-meta">
                        {booking.startTime}–{booking.endTime} đã đặt
                      </p>
                    ))
                  ) : (
                    <p className="card-meta">Còn trống cả ngày</p>
                  )}
                </div>
                <div className="card-footer">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id, selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
