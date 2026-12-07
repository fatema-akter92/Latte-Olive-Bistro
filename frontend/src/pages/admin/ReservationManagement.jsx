import { useEffect, useState } from 'react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const RES_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function ReservationManagement() {
  const [reservations, setReservations] = useState([]);

  const load = () => {
    api.get('/reservations/').then((res) => setReservations(res.data)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    await api.patch(`/reservations/${id}/status/`, { status });
    load();
  };

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>Table Reservations &amp; Special Events</h1>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Guest &amp; Phone</th>
                <th>Table &amp; Zone</th>
                <th>Date &amp; Time</th>
                <th>Occasion &amp; Theme</th>
                <th>Requests</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--muted)', padding: '32px' }}>
                    No table reservations yet.
                  </td>
                </tr>
              ) : (
                reservations.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.reservation_code}</strong></td>
                    <td>
                      <strong>{r.guest_name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{r.guest_phone} • {r.guests_count} guests</div>
                    </td>
                    <td>Table {r.table_number} ({r.zone_name})</td>
                    <td>{r.reservation_date}<br /><span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{r.reservation_time}</span></td>
                    <td>
                      <strong>{r.occasion}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{r.decoration_theme}</div>
                    </td>
                    <td style={{ maxWidth: '180px', fontSize: '0.84rem' }}>{r.special_requests || '-'}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      <select
                        className="form-control"
                        style={{ padding: '5px 8px', fontSize: '0.82rem' }}
                        value={r.status}
                        onChange={(e) => handleStatusChange(r.id, e.target.value)}
                      >
                        {RES_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
