import { useOutletContext, Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, CalendarCheck } from 'lucide-react';

export default function LocationPage() {
  const { settings } = useOutletContext() || {};
  const s = settings || {};

  return (
    <div className="container section-sm">
      <h1 style={{ marginBottom: 'var(--spacing-xl)' }}>Location & Hours</h1>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
          <h3>Contact Information</h3>
          {s.address && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <MapPin size={20} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Address</strong>
                <p style={{ color: 'var(--color-text-secondary)' }}>{s.address}</p>
              </div>
            </div>
          )}
          {s.phone && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Phone size={20} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Phone</strong>
                <p><a href={`tel:${s.phone}`}>{s.phone}</a></p>
              </div>
            </div>
          )}
          {s.email && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Mail size={20} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Email</strong>
                <p><a href={`mailto:${s.email}`}>{s.email}</a></p>
              </div>
            </div>
          )}

          <Link to="/book-table" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
            <CalendarCheck size={16} /> Book a Table
          </Link>
        </div>

        <div className="card card-body">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--spacing-md)' }}>
            <Clock size={20} color="var(--color-primary)" /> Opening Hours
          </h3>
          {s.openingHours?.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <tbody>
                  {s.openingHours.map((h, i) => (
                    <tr key={i}>
                      <td><strong>{h.day}</strong></td>
                      <td style={{ textAlign: 'right' }}>
                        {h.isClosed ? <span className="badge badge-danger">Closed</span> : `${h.open} – ${h.close}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--color-muted)' }}>Hours not configured yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
