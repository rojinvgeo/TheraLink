import { useEffect, useState } from 'react';
import {
  getAdminRecruiters,
  updateAdminRecruiter,
  type AdminPermissions,
  type InternalRecruiterItem,
} from '@/api/admin';

const PERMISSION_FIELDS: Array<{ key: keyof AdminPermissions; label: string }> = [
  { key: 'can_manage_cms', label: 'Website CMS' },
  { key: 'can_manage_support', label: 'Support Queue' },
  { key: 'can_manage_crm', label: 'Recruitment CRM' },
  { key: 'can_manage_vacancies', label: 'Vacancy Approvals' },
  { key: 'can_verify_users', label: 'User Verification' },
  { key: 'can_view_logs', label: 'Activity Logs' },
];

export function AdminPermissionsPanel() {
  const [recruiters, setRecruiters] = useState<InternalRecruiterItem[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminRecruiters()
      .then(setRecruiters)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load staff permissions.'));
  }, []);

  const handleTogglePermission = async (recruiter: InternalRecruiterItem, key: keyof AdminPermissions) => {
    setFeedback(null);
    setError(null);
    try {
      const updated = await updateAdminRecruiter(recruiter.id, { [key]: !recruiter[key] });
      setRecruiters((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setFeedback(`Updated permissions for ${updated.full_name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update permission.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Role & Staff Permissions
        </h2>
        <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
          Control which admin modules each internal recruiter can access. Super-admins always retain full access.
        </p>
      </div>

      {feedback && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#ecfdf5', color: '#065f46', fontSize: '14px' }}>
          {feedback}
        </div>
      )}
      {error && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fef2f2', color: '#991b1b', fontSize: '14px' }}>
          {error}
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '13px', color: '#475569' }}>
              <th style={{ padding: '12px 16px' }}>Staff Member</th>
              {PERMISSION_FIELDS.map((pf) => (
                <th key={pf.key} style={{ padding: '12px 12px', textAlign: 'center' }}>
                  {pf.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recruiters.length === 0 ? (
              <tr>
                <td colSpan={PERMISSION_FIELDS.length + 1} style={{ padding: '20px', color: '#64748b', textAlign: 'center' }}>
                  No internal recruiter accounts found.
                </td>
              </tr>
            ) : (
              recruiters.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{r.full_name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{r.email} · {r.department}</div>
                  </td>
                  {PERMISSION_FIELDS.map((pf) => (
                    <td key={pf.key} style={{ padding: '12px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        aria-label={`${pf.label} for ${r.email}`}
                        checked={Boolean(r[pf.key])}
                        onChange={() => handleTogglePermission(r, pf.key)}
                      />
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
