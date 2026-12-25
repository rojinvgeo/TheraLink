import { useCallback, useEffect, useState } from 'react';
import { getAdminActivityLogs, type AdminActivityLogItem } from '@/api/admin';
import { Button } from '@/components/ui/Button';

export function AdminActivityLogsPanel() {
  const [logs, setLogs] = useState<AdminActivityLogItem[]>([]);
  const [search, setSearch] = useState('');
  const [targetType, setTargetType] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(() => {
    setError(null);
    getAdminActivityLogs({
      q: search.trim() || undefined,
      target_type: targetType || undefined,
    })
      .then(setLogs)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load activity logs.'));
  }, [search, targetType]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            Admin Activity Logs
          </h2>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
            Immutable, read-only audit trail of admin actions across the platform.
          </p>
        </div>
        <span style={{ padding: '4px 10px', borderRadius: '999px', background: '#f1f5f9', color: '#334155', fontSize: '12px', fontWeight: 600 }}>
          Read-Only Audit Trail
        </span>
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input
          placeholder="Search actor, action, target, or details..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: '220px', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
        />
        <select
          aria-label="Filter logs by target type"
          value={targetType}
          onChange={(e) => setTargetType(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff' }}
        >
          <option value="">All target types</option>
          <option value="blog">Blog</option>
          <option value="faq">FAQ</option>
          <option value="testimonial">Testimonial</option>
          <option value="announcement">Announcement</option>
          <option value="support_ticket">Support Ticket</option>
          <option value="partner_support_ticket">Partner Support</option>
          <option value="recruiter">Recruiter</option>
          <option value="vacancy">Vacancy</option>
        </select>
        <Button type="button" variant="outline" onClick={loadLogs}>
          Refresh
        </Button>
      </div>

      {error && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fef2f2', color: '#991b1b', fontSize: '14px' }}>
          {error}
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '13px', color: '#475569' }}>
              <th style={{ padding: '12px 16px' }}>Timestamp</th>
              <th style={{ padding: '12px 16px' }}>Actor</th>
              <th style={{ padding: '12px 16px' }}>Action</th>
              <th style={{ padding: '12px 16px' }}>Target</th>
              <th style={{ padding: '12px 16px' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '20px', color: '#64748b', textAlign: 'center' }}>
                  No activity logs found.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                  <td style={{ padding: '12px 16px', color: '#64748b', whiteSpace: 'nowrap' }}>
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 500, color: '#0f172a' }}>
                    {log.actor_email || 'System'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{log.action}</code>
                  </td>
                  <td style={{ padding: '12px 16px', color: '#334155' }}>
                    {log.target_type}: {log.target_label || log.target_id}
                  </td>
                  <td style={{ padding: '12px 16px', color: '#64748b' }}>
                    {log.details || '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
