import { useCallback, useEffect, useState } from 'react';
import {
  getAdminSupportTickets,
  updateAdminSupportTicket,
  getAdminPartnerSupportTickets,
  updateAdminPartnerSupportTicket,
  getAdminStaff,
  type AdminSupportTicket,
  type AdminPartnerSupportTicket,
  type AdminStaffMember,
  type SupportTicketStatus,
} from '@/api/admin';
import { Button } from '@/components/ui/Button';

export function AdminSupportPanel() {
  const [queue, setQueue] = useState<'general' | 'partner'>('general');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [tickets, setTickets] = useState<AdminSupportTicket[]>([]);
  const [partnerTickets, setPartnerTickets] = useState<AdminPartnerSupportTicket[]>([]);
  const [staff, setStaff] = useState<AdminStaffMember[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { status: SupportTicketStatus; assigned_to: string; admin_reply: string }>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(() => {
    setError(null);
    Promise.all([
      getAdminSupportTickets(statusFilter),
      getAdminPartnerSupportTickets(statusFilter),
      getAdminStaff(),
    ])
      .then(([generalData, partnerData, staffData]) => {
        setTickets(generalData);
        setPartnerTickets(partnerData);
        setStaff(staffData);
        const nextDrafts: Record<string, { status: SupportTicketStatus; assigned_to: string; admin_reply: string }> = {};
        for (const t of generalData) {
          nextDrafts[t.id] = {
            status: t.status,
            assigned_to: t.assigned_to ? String(t.assigned_to) : '',
            admin_reply: t.admin_reply || '',
          };
        }
        for (const t of partnerData) {
          nextDrafts[t.id] = {
            status: t.status,
            assigned_to: t.assigned_to ? String(t.assigned_to) : '',
            admin_reply: t.admin_reply || '',
          };
        }
        setDrafts(nextDrafts);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load support queue.'));
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveTicket = async (id: string, isPartner: boolean) => {
    const draft = drafts[id];
    if (!draft) return;
    setFeedback(null);
    setError(null);
    const payload = {
      status: draft.status,
      assigned_to: draft.assigned_to ? Number(draft.assigned_to) : null,
      admin_reply: draft.admin_reply,
    };
    try {
      if (isPartner) {
        const updated = await updateAdminPartnerSupportTicket(id, payload);
        setPartnerTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const updated = await updateAdminSupportTicket(id, payload);
        setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      }
      setFeedback('Ticket updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update ticket.');
    }
  };

  const activeList = queue === 'general' ? tickets : partnerTickets;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Customer Support Management
        </h2>
        <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
          Assign, reply to, and resolve user grievances and partner support tickets.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant={queue === 'general' ? 'primary' : 'outline'} onClick={() => setQueue('general')}>
            General & Grievances ({tickets.length})
          </Button>
          <Button variant={queue === 'partner' ? 'primary' : 'outline'} onClick={() => setQueue('partner')}>
            Partner Tickets ({partnerTickets.length})
          </Button>
        </div>

        <select
          aria-label="Filter tickets by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff' }}
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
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

      {activeList.length === 0 ? (
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', color: '#64748b' }}>
          No support tickets match this filter.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {activeList.map((ticket) => {
            const draft = drafts[ticket.id] || {
              status: ticket.status,
              assigned_to: ticket.assigned_to ? String(ticket.assigned_to) : '',
              admin_reply: ticket.admin_reply || '',
            };
            const isPartner = queue === 'partner';
            const subtitle = isPartner
              ? `${(ticket as AdminPartnerSupportTicket).partner_company} (${(ticket as AdminPartnerSupportTicket).partner_email})`
              : `${(ticket as AdminSupportTicket).requester_name} (${(ticket as AdminSupportTicket).requester_email}) · ${(ticket as AdminSupportTicket).requester_role}`;

            return (
              <div key={ticket.id} style={{ background: '#fff', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'grid', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '16px', color: '#0f172a' }}>{ticket.subject}</div>
                    <div style={{ fontSize: '13px', color: '#64748b' }}>{subtitle} · {ticket.category_label}</div>
                  </div>
                  <span style={{ padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, background: ticket.status === 'resolved' ? '#dcfce7' : '#fef3c7', color: ticket.status === 'resolved' ? '#166534' : '#92400e' }}>
                    {ticket.status_label}
                  </span>
                </div>

                <p style={{ margin: 0, fontSize: '14px', color: '#334155', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px' }}>
                  {ticket.message}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  <select
                    aria-label={`Assign ticket ${ticket.subject}`}
                    value={draft.assigned_to}
                    onChange={(e) => setDrafts((prev) => ({ ...prev, [ticket.id]: { ...draft, assigned_to: e.target.value } }))}
                    style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="">Unassigned</option>
                    {staff.map((s) => (
                      <option key={s.id} value={String(s.id)}>
                        {s.name} ({s.email})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={`Status for ${ticket.subject}`}
                    value={draft.status}
                    onChange={(e) => setDrafts((prev) => ({ ...prev, [ticket.id]: { ...draft, status: e.target.value as SupportTicketStatus } }))}
                    style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                <textarea
                  rows={2}
                  placeholder="Write admin reply..."
                  value={draft.admin_reply}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [ticket.id]: { ...draft, admin_reply: e.target.value } }))}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <Button size="sm" onClick={() => handleSaveTicket(ticket.id, isPartner)}>
                    Save Ticket Update
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
