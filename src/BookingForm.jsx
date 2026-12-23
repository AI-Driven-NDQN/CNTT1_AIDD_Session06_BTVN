import {useEffect, useState} from 'react';
import {CURRENT_USER, DEFAULT_BOOKING_DATE, formatDateVN} from './utils/date.js';

const initialForm = {
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: DEFAULT_BOOKING_DATE,
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({preset}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setRooms(data);
        if (data.length > 0) {
          setForm((prev) => {
            const exists = data.some((room) => String(room.id) === String(prev.roomId));
            return exists ? prev : {...prev, roomId: String(data[0].id)};
          });
        }
      })
      .catch(() => {
        if (active) setStatus({type: 'error', text: 'Không thể tải danh sách phòng họp'});
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      roomId: preset.roomId ? String(preset.roomId) : prev.roomId,
      date: preset.date || prev.date,
    }));
    setStatus({type: '', text: ''});
  }, [preset]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((prev) => ({...prev, [name]: event.target.value})),
  });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.roomId) {
      setStatus({type: 'error', text: 'Vui lòng chọn phòng họp'});
      return;
    }
    if (!form.title.trim()) {
      setStatus({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp'});
      return;
    }
    if (!form.date) {
      setStatus({type: 'error', text: 'Vui lòng chọn ngày đặt phòng'});
      return;
    }
    if (!form.startTime || !form.endTime || form.endTime <= form.startTime) {
      setStatus({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu'});
      return;
    }

    setSubmitting(true);
    setStatus({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...form, title: form.title.trim()}),
      });
      const result = await response.json();
      if (response.ok) {
        setStatus({type: 'success', text: 'Đã đặt phòng thành công'});
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setStatus({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setStatus({type: 'error', text: 'Không thể kết nối máy chủ, vui lòng thử lại'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="booking-heading">
      <h1 id="booking-heading" className="page-title">
        Đặt phòng
      </h1>
      <form className="card form-card" onSubmit={submit} noValidate>
        <div className="form-group">
          <label htmlFor="booking-room">Phòng</label>
          <select id="booking-room" {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} ({room.capacity} người)
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="booking-title">Nội dung</label>
          <input
            id="booking-title"
            type="text"
            placeholder="Nhập nội dung cuộc họp"
            {...field('title')}
          />
        </div>

        <div className="form-group">
          <label htmlFor="booking-date">Ngày</label>
          <input id="booking-date" type="date" {...field('date')} />
          {form.date && <span className="field-hint">Ngày hiển thị: {formatDateVN(form.date)}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="booking-start">Từ</label>
            <input id="booking-start" type="time" {...field('startTime')} />
          </div>
          <div className="form-group">
            <label htmlFor="booking-end">Đến</label>
            <input id="booking-end" type="time" {...field('endTime')} />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Đang đặt...' : 'Đặt phòng'}
        </button>

        {status.text && (
          <p
            className={`feedback ${status.type === 'success' ? 'feedback-success' : 'feedback-error'}`}
            role="status"
          >
            {status.text}
          </p>
        )}
      </form>
    </section>
  );
}
