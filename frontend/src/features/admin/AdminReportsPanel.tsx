import { useCallback, useEffect, useState } from 'react';
import {
  downloadAdminReport,
  getAdminReport,
  type AdminReportData,
  type AdminReportFormat,
  type AdminReportType,
} from '@/api/admin';
import { Button } from '@/components/ui/Button';
import { Download } from 'lucide-react';

const REPORT_TYPE_OPTIONS: { value: AdminReportType; label: string }[] = [
  { value: 'conversion_funnel', label: 'Conversion Funnel' },
  { value: 'time_to_hire', label: 'Time-to-Hire' },
  { value: 'referral_summary', label: 'Referral Summary' },
  { value: 'operations_overview', label: 'Operations Overview' },
];

function formatSummaryLabel(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatSummaryValue(key: string, value: number): string {
  if (key.includes('rate')) return `${value}%`;
  if (key.includes('commission')) return `₹${value.toLocaleString('en-IN')}`;
  if (key.includes('days')) return `${value} days`;
  return value.toLocaleString('en-IN');
}

export function AdminReportsPanel() {
  const [reportType, setReportType] = useState<AdminReportType>('conversion_funnel');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [appliedStartDate, setAppliedStartDate] = useState('');
  const [appliedEndDate, setAppliedEndDate] = useState('');
  const [exportFormat, setExportFormat] = useState<AdminReportFormat>('csv');
  const [report, setReport] = useState<AdminReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(() => {
    setLoading(true);
    setError(null);
    getAdminReport({
      report_type: reportType,
      start_date: appliedStartDate || undefined,
      end_date: appliedEndDate || undefined,
    })
      .then(setReport)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load report.'))
      .finally(() => setLoading(false));
  }, [reportType, appliedStartDate, appliedEndDate]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleApplyDates = () => {
    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
  };

  const handleClearDates = () => {
    setStartDate('');
    setEndDate('');
    setAppliedStartDate('');
    setAppliedEndDate('');
  };

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    try {
      await downloadAdminReport({
        report_type: reportType,
        export_format: exportFormat,
        start_date: appliedStartDate || undefined,
        end_date: appliedEndDate || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download report.');
    } finally {
      setDownloading(false);
    }
  };

  const summaryEntries = report ? Object.entries(report.summary) : [];
  const maxStageCount = report?.stages?.reduce((max, s) => Math.max(max, s.count), 0) || 1;
  const maxVacancyDays =
    report?.vacancy_breakdown?.reduce((max, v) => Math.max(max, v.avg_days_to_hire), 0) || 1;
  const maxReferralStage =
    report?.stage_counts?.reduce((max, s) => Math.max(max, s.count), 0) || 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            Recruitment Reports & Exports
          </h2>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
            Track hiring funnel conversion, time-to-hire, referral performance, and platform operations.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            aria-label="Export format"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as AdminReportFormat)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '14px' }}
          >
            <option value="csv">CSV</option>
            <option value="pdf">PDF</option>
          </select>
          <Button type="button" onClick={handleDownload} disabled={downloading || loading}>
            <Download size={16} style={{ marginRight: '6px' }} />
            {downloading ? 'Downloading...' : 'Download Report'}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'end', background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 500, color: '#334155' }}>
          Report Type
          <select
            aria-label="Report type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value as AdminReportType)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', minWidth: '200px' }}
          >
            {REPORT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 500, color: '#334155' }}>
          Start Date
          <input
            aria-label="Start date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 500, color: '#334155' }}>
          End Date
          <input
            aria-label="End date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
        </label>

        <Button type="button" variant="outline" onClick={handleApplyDates}>
          Apply Range
        </Button>
        {(appliedStartDate || appliedEndDate) && (
          <Button type="button" variant="text" onClick={handleClearDates}>
            Clear Dates
          </Button>
        )}
      </div>

      {error && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fef2f2', color: '#991b1b', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {loading && !report ? (
        <div style={{ padding: '32px', textAlign: 'center', color: '#64748b', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          Generating report...
        </div>
      ) : report ? (
        <>
          {/* Summary Metric Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
            {summaryEntries.map(([key, val]) => (
              <div
                key={key}
                style={{
                  background: '#fff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  padding: '16px',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {formatSummaryLabel(key)}
                </div>
                <div style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
                  {formatSummaryValue(key, val)}
                </div>
              </div>
            ))}
          </div>

          {/* Charts & Tables per Report Type */}
          {report.report_type === 'conversion_funnel' && report.stages && (
            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                Hiring Conversion Funnel
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {report.stages.map((stage) => {
                  const widthPct = Math.max(4, Math.round((stage.count / maxStageCount) * 100));
                  return (
                    <div key={stage.stage} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                        <span>{stage.stage}</span>
                        <span>
                          {stage.count} ({stage.conversion_from_applied}% of Applied)
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '12px', borderRadius: '999px', background: '#f1f5f9', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${stage.count === 0 ? 0 : widthPct}%`,
                            height: '100%',
                            borderRadius: '999px',
                            background: 'linear-gradient(90deg, #0ea5e9, #0284c7)',
                            transition: 'width 0.3s ease',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {report.report_type === 'time_to_hire' && report.vacancy_breakdown && (
            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                Average Time-to-Hire by Vacancy
              </h3>
              {report.vacancy_breakdown.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
                  No joined hires recorded in the selected date range.
                </p>
              ) : (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {report.vacancy_breakdown.map((row, idx) => {
                      const widthPct = Math.max(6, Math.round((row.avg_days_to_hire / maxVacancyDays) * 100));
                      return (
                        <div key={`${row.vacancy_title}-${row.centre_name}-${idx}`} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                            <span>{row.vacancy_title} ({row.centre_name})</span>
                            <span>{row.avg_days_to_hire} days ({row.hires} hires)</span>
                          </div>
                          <div style={{ width: '100%', height: '10px', borderRadius: '999px', background: '#f1f5f9', overflow: 'hidden' }}>
                            <div style={{ width: `${row.avg_days_to_hire === 0 ? 4 : widthPct}%`, height: '100%', borderRadius: '999px', background: '#10b981' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {report.report_type === 'referral_summary' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {report.stage_counts && (
                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                    Referral Pipeline Distribution
                  </h3>
                  {report.stage_counts.map((item) => {
                    const widthPct = Math.max(4, Math.round((item.count / maxReferralStage) * 100));
                    return (
                      <div key={item.code} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                          <span>{item.stage}</span>
                          <span>{item.count}</span>
                        </div>
                        <div style={{ width: '100%', height: '10px', borderRadius: '999px', background: '#f1f5f9', overflow: 'hidden' }}>
                          <div style={{ width: `${item.count === 0 ? 0 : widthPct}%`, height: '100%', borderRadius: '999px', background: '#8b5cf6' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '13px', color: '#475569' }}>
                      <th style={{ padding: '12px 16px' }}>Partner</th>
                      <th style={{ padding: '12px 16px' }}>Referrals</th>
                      <th style={{ padding: '12px 16px' }}>Placed</th>
                      <th style={{ padding: '12px 16px' }}>Conversion</th>
                      <th style={{ padding: '12px 16px' }}>Commission</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!report.partner_breakdown || report.partner_breakdown.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '20px', color: '#64748b', textAlign: 'center' }}>
                          No referral activity in the selected date range.
                        </td>
                      </tr>
                    ) : (
                      report.partner_breakdown.map((row, idx) => (
                        <tr key={`${row.partner_name}-${idx}`} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                          <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0f172a' }}>{row.partner_name}</td>
                          <td style={{ padding: '12px 16px' }}>{row.referrals}</td>
                          <td style={{ padding: '12px 16px' }}>{row.placed}</td>
                          <td style={{ padding: '12px 16px' }}>{row.conversion_rate}%</td>
                          <td style={{ padding: '12px 16px' }}>₹{row.commission_amount.toLocaleString('en-IN')}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {report.report_type === 'operations_overview' && report.metrics && (
            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '13px', color: '#475569' }}>
                    <th style={{ padding: '12px 16px' }}>Operational Metric</th>
                    <th style={{ padding: '12px 16px' }}>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {report.metrics.map((row) => (
                    <tr key={row.metric} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0f172a' }}>{row.metric}</td>
                      <td style={{ padding: '12px 16px', color: '#334155' }}>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
