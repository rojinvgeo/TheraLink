import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  createAdminExpense,
  downloadAdminPayoutStatement,
  getAdminFinanceOverview,
  refundAdminPayment,
  updateAdminPayout,
  type AdminFinanceOverview,
} from '@/api/admin';
import { Button } from '@/components/ui/Button';

export function AdminFinancePanel() {
  const [data, setData] = useState<AdminFinanceOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [payoutRefs, setPayoutRefs] = useState<Record<string, string>>({});
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'operations',
    amount: '',
    expense_date: new Date().toISOString().slice(0, 10),
    reference: '',
  });

  const loadFinance = useCallback(() => {
    setLoading(true);
    setError(null);
    getAdminFinanceOverview()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load finance overview.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  const handleRefund = async (source: 'platform' | 'centre' | 'partner', id: string) => {
    setError(null);
    setFeedback(null);
    try {
      const res = await refundAdminPayment({ source, id, reason: 'Admin processed refund' });
      setFeedback(`Payment refunded (${res.refund_id || 'processed'}).`);
      loadFinance();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refund payment.');
    }
  };

  const handlePayoutAction = async (id: string, action: 'approve' | 'mark_paid' | 'reject') => {
    setError(null);
    setFeedback(null);
    try {
      const ref = (payoutRefs[id] || '').trim();
      await updateAdminPayout(id, {
        action,
        reference_number: action === 'mark_paid' ? ref : undefined,
      });
      setFeedback(`Payout updated (${action.replace('_', ' ')}).`);
      loadFinance();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update payout.');
    }
  };

  const handleAddExpense = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      await createAdminExpense(expenseForm);
      setExpenseForm({
        title: '',
        category: 'operations',
        amount: '',
        expense_date: new Date().toISOString().slice(0, 10),
        reference: '',
      });
      setFeedback('Expense recorded.');
      loadFinance();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record expense.');
    }
  };

  const summary = data?.summary;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            Revenue, Refunds &amp; Payouts
          </h2>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
            Reconcile platform revenue streams, refunds, partner payouts, commission statements, and expenses.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={loadFinance} disabled={loading}>
          Refresh
        </Button>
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

      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '12px' }}>
          {[
            { label: 'Total Revenue', val: summary.total_revenue },
            { label: 'Subscriptions', val: summary.subscriptions_revenue },
            { label: 'Featured Jobs', val: summary.featured_jobs_revenue },
            { label: 'Recruitment Services', val: summary.recruitment_services_revenue },
            { label: 'Total Expenses', val: summary.total_expenses },
            { label: 'Pending Payouts', val: summary.pending_payouts },
            { label: 'Net Balance', val: summary.net_balance },
          ].map((card) => (
            <div
              key={card.label}
              style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px' }}
            >
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                {card.label}
              </div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
                ₹{card.val.toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Partner Payouts & Commission Statements */}
      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
        <div style={{ padding: '16px 16px 8px', fontWeight: 700, fontSize: '16px', color: '#0f172a' }}>
          Partner Payout Requests &amp; Commission Statements
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '13px', color: '#475569' }}>
              <th style={{ padding: '12px 16px' }}>Partner</th>
              <th style={{ padding: '12px 16px' }}>Amount</th>
              <th style={{ padding: '12px 16px' }}>Method</th>
              <th style={{ padding: '12px 16px' }}>Status</th>
              <th style={{ padding: '12px 16px' }}>Transfer Ref</th>
              <th style={{ padding: '12px 16px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!data || data.payouts.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '20px', color: '#64748b', textAlign: 'center' }}>
                  No payout requests found.
                </td>
              </tr>
            ) : (
              data.payouts.map((payout) => (
                <tr key={payout.id} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{payout.partner_company}</td>
                  <td style={{ padding: '12px 16px' }}>₹{payout.amount}</td>
                  <td style={{ padding: '12px 16px' }}>{payout.method_label}</td>
                  <td style={{ padding: '12px 16px' }}>{payout.status_label}</td>
                  <td style={{ padding: '12px 16px' }}>
                    {payout.status === 'paid' ? (
                      payout.reference_number
                    ) : (
                      <input
                        placeholder="UTR / Transfer Ref"
                        value={payoutRefs[payout.id] ?? payout.reference_number ?? ''}
                        onChange={(e) => setPayoutRefs((prev) => ({ ...prev, [payout.id]: e.target.value }))}
                        style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '140px' }}
                      />
                    )}
                  </td>
                  <td style={{ padding: '12px 16px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {payout.status === 'requested' && (
                      <Button type="button" size="sm" variant="outline" onClick={() => handlePayoutAction(payout.id, 'approve')}>
                        Approve
                      </Button>
                    )}
                    {(payout.status === 'requested' || payout.status === 'approved') && (
                      <>
                        <Button type="button" size="sm" onClick={() => handlePayoutAction(payout.id, 'mark_paid')}>
                          Mark Paid
                        </Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => handlePayoutAction(payout.id, 'reject')}>
                          Reject
                        </Button>
                      </>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => downloadAdminPayoutStatement(payout.id)}
                    >
                      Statement PDF
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Payments & Refunds */}
      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
        <div style={{ padding: '16px 16px 8px', fontWeight: 700, fontSize: '16px', color: '#0f172a' }}>
          Payments &amp; Refunds
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '13px', color: '#475569' }}>
              <th style={{ padding: '12px 16px' }}>Customer</th>
              <th style={{ padding: '12px 16px' }}>Stream</th>
              <th style={{ padding: '12px 16px' }}>Order ID</th>
              <th style={{ padding: '12px 16px' }}>Amount</th>
              <th style={{ padding: '12px 16px' }}>Status</th>
              <th style={{ padding: '12px 16px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {!data || data.payments.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '20px', color: '#64748b', textAlign: 'center' }}>
                  No payments recorded yet.
                </td>
              </tr>
            ) : (
              data.payments.map((p) => (
                <tr key={`${p.source}-${p.id}`} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{p.customer_name}</td>
                  <td style={{ padding: '12px 16px' }}>{p.stream}</td>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace' }}>{p.order_id}</td>
                  <td style={{ padding: '12px 16px' }}>₹{p.total_amount.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '12px 16px' }}>{p.status}</td>
                  <td style={{ padding: '12px 16px' }}>
                    {p.status === 'captured' && (
                      <Button type="button" size="sm" variant="outline" onClick={() => handleRefund(p.source, p.id)}>
                        Refund
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Expense Tracker */}
      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontWeight: 700, fontSize: '16px', color: '#0f172a' }}>Expense Tracker</div>
        <form onSubmit={handleAddExpense} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            required
            placeholder="Expense title"
            value={expenseForm.title}
            onChange={(e) => setExpenseForm((prev) => ({ ...prev, title: e.target.value }))}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', minWidth: '180px' }}
          />
          <select
            aria-label="Expense category"
            value={expenseForm.category}
            onChange={(e) => setExpenseForm((prev) => ({ ...prev, category: e.target.value }))}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff' }}
          >
            <option value="operations">Operations</option>
            <option value="marketing">Marketing</option>
            <option value="software">Software &amp; Infra</option>
            <option value="payout">Partner Payout</option>
            <option value="refund">Customer Refund</option>
            <option value="other">Other</option>
          </select>
          <input
            required
            type="number"
            step="0.01"
            min="1"
            placeholder="Amount (INR)"
            value={expenseForm.amount}
            onChange={(e) => setExpenseForm((prev) => ({ ...prev, amount: e.target.value }))}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '130px' }}
          />
          <input
            required
            type="date"
            aria-label="Expense date"
            value={expenseForm.expense_date}
            onChange={(e) => setExpenseForm((prev) => ({ ...prev, expense_date: e.target.value }))}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
          <Button type="submit">Add Expense</Button>
        </form>

        {data && data.expenses.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '13px', color: '#475569' }}>
                <th style={{ padding: '10px 12px' }}>Date</th>
                <th style={{ padding: '10px 12px' }}>Title</th>
                <th style={{ padding: '10px 12px' }}>Category</th>
                <th style={{ padding: '10px 12px' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.expenses.map((exp) => (
                <tr key={exp.id} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                  <td style={{ padding: '10px 12px' }}>{exp.expense_date}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600 }}>{exp.title}</td>
                  <td style={{ padding: '10px 12px' }}>{exp.category_label}</td>
                  <td style={{ padding: '10px 12px' }}>₹{exp.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
