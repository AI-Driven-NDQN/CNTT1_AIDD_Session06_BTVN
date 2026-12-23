import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN} from './utils/date.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`);
      if (!response.ok) throw new Error('fetch');
      const data = await response.json();
      setBookings(data);
    } catch {
      setError('Không thể tải danh sách lịch đã đặt, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    if (!confirmTarget) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setConfirmTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmTarget, cancelling]);

  const confirmCancel = async () => {
    if (!confirmTarget) return;
    setCancelling(true);
    setError('');
    setFeedback('');
    try {
      const response = await fetch(`/api/bookings/${confirmTarget.id}/cancel`, {method: 'PATCH'});
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Không thể hủy lịch đặt phòng');
        setConfirmTarget(null);
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === confirmTarget.id ? result.booking : item)),
      );
      setFeedback('Đã hủy lịch đặt phòng');
      setConfirmTarget(null);
    } catch {
      setError('Không thể kết nối máy chủ, vui lòng thử lại');
      setConfirmTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">
        Lịch của tôi
      </h1>

      {feedback && (
        <p className="feedback feedback-success" role="status">
          {feedback}
        </p>
      )}
      {error && (
        <p className="feedback feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải lịch đặt phòng...</p>
      ) : bookings.length === 0 ? (
        <div className="card empty-state">Bạn chưa có lịch đặt phòng nào.</div>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card booking-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="status-row">
                  <span className={`status-badge ${isBooked ? 'status-booked' : 'status-cancelled'}`}>
                    {isBooked ? 'Đã đặt' : 'Đã hủy'}
                  </span>
                </div>
                {isBooked && (
                  <div className="card-footer">
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setConfirmTarget(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmTarget && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => !cancelling && setConfirmTarget(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-modal-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch <strong>{confirmTarget.title}</strong> ({confirmTarget.roomName},{' '}
              {formatDateVN(confirmTarget.date)} · {confirmTarget.startTime}–{confirmTarget.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setConfirmTarget(null)}
              >
                Giữ lại
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={cancelling}
                onClick={confirmCancel}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
