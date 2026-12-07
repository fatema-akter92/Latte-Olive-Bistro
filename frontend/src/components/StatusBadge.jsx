const STATUS_MAP = {
  Pending: 'badge-warning',
  Confirmed: 'badge-info',
  Preparing: 'badge-latte',
  Ready: 'badge-olive',
  Completed: 'badge-olive',
  Cancelled: 'badge-danger',
  Available: 'badge-olive',
  Reserved: 'badge-warning',
  Occupied: 'badge-latte',
  Paid: 'badge-olive',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_MAP[status] || 'badge-sand';
  return <span className={`badge ${cls}`}>{status}</span>;
}
