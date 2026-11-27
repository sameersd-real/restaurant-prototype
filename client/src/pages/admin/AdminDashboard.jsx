import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Clock, CheckCircle, CalendarCheck, Users, DollarSign, Star } from 'lucide-react';
import { adminAPI } from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then((r) => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const s = stats || {};
  const cards = [
    { label: 'Total Orders', value: s.totalOrders || 0, icon: ShoppingBag, color: 'var(--color-primary)' },
    { label: 'Pending Orders', value: s.pendingOrders || 0, icon: Clock, color: 'var(--color-warning)' },
    { label: 'Completed Orders', value: s.completedOrders || 0, icon: CheckCircle, color: 'var(--color-success)' },
    { label: '30-Day Revenue', value: `$${Number(s.revenue30Days || 0).toFixed(2)}`, icon: DollarSign, color: 'var(--color-primary)' },
    { label: 'Total Reservations', value: s.totalReservations || 0, icon: CalendarCheck, color: 'var(--color-info)' },
    { label: 'Pending Reservations', value: s.pendingReservations || 0, icon: Clock, color: 'var(--color-warning)' },
    { label: 'Customers', value: s.totalCustomers || 0, icon: Users, color: 'var(--color-secondary)' },
    { label: 'Pending Reviews', value: s.pendingReviews || 0, icon: Star, color: 'var(--color-primary)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      <h1>Dashboard Overview</h1>

      <div className="grid-4">
        {cards.map((c, i) => (
          <div key={i} className="card card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{c.label}</div>
              <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 4 }}>{c.value}</div>
            </div>
            <div style={{
              width: 44, height: 44, borderRadius: 'var(--radius-md)',
              background: 'var(--color-surface-hover)', color: c.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <c.icon size={22} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
            <h3>Recent Orders</h3>
            <Link to="/admin/orders" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {s.recentOrders?.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr><th>ID</th><th>Customer</th><th>Total</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {s.recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td><Link to={`/admin/orders/${o._id}`}>#{o._id.slice(-6)}</Link></td>
                      <td>{o.user?.name || 'Customer'}</td>
                      <td>${Number(o.total).toFixed(2)}</td>
                      <td><span className="badge badge-primary">{o.orderStatus}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p style={{ color: 'var(--color-muted)' }}>No orders yet.</p>}
        </div>

        <div className="card card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
            <h3>Upcoming Confirmed Reservations</h3>
            <Link to="/admin/reservations" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {s.upcomingReservations?.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr><th>Date</th><th>Time</th><th>Guest</th><th>Party</th></tr>
                </thead>
                <tbody>
                  {s.upcomingReservations.map((b) => (
                    <tr key={b._id}>
                      <td>{new Date(b.reservationDate).toLocaleDateString()}</td>
                      <td>{b.fromTime}</td>
                      <td>{b.customerName}</td>
                      <td>{b.guestCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p style={{ color: 'var(--color-muted)' }}>No upcoming confirmed reservations.</p>}
        </div>
      </div>
    </div>
  );
}
