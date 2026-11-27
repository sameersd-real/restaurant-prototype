import { useEffect, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import { adminAPI } from '../../services/api';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (search.trim()) params.search = search.trim();
    adminAPI.getCustomers(params)
      .then((r) => {
        setCustomers(r.data.data || []);
        setPagination(r.data.pagination || { page: 1, pages: 1 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search]);

  const openDetails = async (id) => {
    try {
      const res = await adminAPI.getCustomerDetails(id);
      setDetail(res.data.data);
    } catch {}
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      <h1>Customers</h1>

      <div style={{ position: 'relative', maxWidth: 360 }}>
        <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)' }} />
        <input className="form-input" placeholder="Search name or phone..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} style={{ paddingLeft: 40 }} />
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Phone</th><th>Address</th><th>Joined</th><th>Action</th></tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.phone}</td>
                    <td style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.address}</td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => openDetails(c._id)}>
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={pagination.page} pages={pagination.pages} onPage={setPage} />
        </>
      )}

      <Modal isOpen={!!detail} onClose={() => setDetail(null)} title={detail?.user?.name || 'Customer Details'} maxWidth={680}>
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <p><strong>Phone:</strong> {detail.user.phone}</p>
              <p><strong>Address:</strong> {detail.user.address}</p>
            </div>
            <div>
              <h4 style={{ marginBottom: 8 }}>Recent Orders ({detail.orders.length})</h4>
              {detail.orders.length === 0 ? <p style={{ color: 'var(--color-muted)' }}>No orders</p> : (
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {detail.orders.map((o) => (
                    <li key={o._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                      <span>#{o._id.slice(-6)} — {new Date(o.createdAt).toLocaleDateString()}</span>
                      <span><strong>${Number(o.total).toFixed(2)}</strong> ({o.orderStatus})</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h4 style={{ marginBottom: 8 }}>Recent Reservations ({detail.bookings.length})</h4>
              {detail.bookings.length === 0 ? <p style={{ color: 'var(--color-muted)' }}>No reservations</p> : (
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {detail.bookings.map((b) => (
                    <li key={b._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                      <span>{new Date(b.reservationDate).toLocaleDateString()} ({b.fromTime})</span>
                      <span>{b.guestCount} guests ({b.status})</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
