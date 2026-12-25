import csv
import io
from datetime import date, datetime
from decimal import Decimal
from django.db.models import Q
from django.utils import timezone
from .models import (
    CentreProfile,
    Inquiry,
    JobApplication,
    PartnerProfile,
    PartnerSupportTicket,
    ReferralCommission,
    SupportTicket,
    TherapistProfile,
    TherapistReferral,
    Vacancy,
)

REPORT_TYPES = (
    'conversion_funnel',
    'time_to_hire',
    'referral_summary',
    'operations_overview',
)

REPORT_LABELS = {
    'conversion_funnel': 'Conversion Funnel',
    'time_to_hire': 'Time-to-Hire',
    'referral_summary': 'Referral Summary',
    'operations_overview': 'Operations Overview',
}


def parse_report_dates(start_date_str='', end_date_str=''):
    """Parse optional YYYY-MM-DD date filters, raising ValueError on invalid input."""
    start_date = None
    end_date = None
    if start_date_str:
        start_date = date.fromisoformat(start_date_str.strip())
    if end_date_str:
        end_date = date.fromisoformat(end_date_str.strip())
    if start_date and end_date and start_date > end_date:
        raise ValueError('start_date cannot be after end_date.')
    return start_date, end_date


def _filter_by_created_date(qs, start_date, end_date):
    if start_date:
        qs = qs.filter(created_at__date__gte=start_date)
    if end_date:
        qs = qs.filter(created_at__date__lte=end_date)
    return qs


def _pct(part, whole):
    if not whole:
        return 0.0
    return round((part / whole) * 100, 1)


def build_conversion_funnel_report(start_date=None, end_date=None):
    """Aggregate JobApplication progression across Applied -> Shortlisted -> Interview -> Offer -> Joined."""
    apps = _filter_by_created_date(
        JobApplication.objects.select_related('vacancy', 'vacancy__centre'),
        start_date,
        end_date,
    )

    total_applied = apps.count()
    shortlisted_statuses = {'shortlisted', 'interview_scheduled', 'selected', 'offer_issued', 'joined'}
    interview_statuses = {'interview_scheduled', 'selected', 'offer_issued', 'joined'}
    offer_statuses = {'offer_issued', 'joined'}

    shortlisted_count = apps.filter(status__in=shortlisted_statuses).count()
    interview_count = apps.filter(
        Q(status__in=interview_statuses) | Q(interview_scheduled_at__isnull=False)
    ).count()
    offer_count = apps.filter(
        Q(status__in=offer_statuses) | Q(offer_status__in=['issued', 'accepted'])
    ).count()
    joined_count = apps.filter(Q(status='joined') | Q(joining_status='joined')).count()
    not_selected_count = apps.filter(status='not_selected').count()

    stages = [
        {'stage': 'Applied', 'count': total_applied, 'conversion_from_applied': _pct(total_applied, total_applied), 'step_conversion': 100.0 if total_applied else 0.0},
        {'stage': 'Shortlisted', 'count': shortlisted_count, 'conversion_from_applied': _pct(shortlisted_count, total_applied), 'step_conversion': _pct(shortlisted_count, total_applied)},
        {'stage': 'Interview', 'count': interview_count, 'conversion_from_applied': _pct(interview_count, total_applied), 'step_conversion': _pct(interview_count, shortlisted_count)},
        {'stage': 'Offer', 'count': offer_count, 'conversion_from_applied': _pct(offer_count, total_applied), 'step_conversion': _pct(offer_count, interview_count)},
        {'stage': 'Joined', 'count': joined_count, 'conversion_from_applied': _pct(joined_count, total_applied), 'step_conversion': _pct(joined_count, offer_count)},
    ]

    return {
        'report_type': 'conversion_funnel',
        'title': REPORT_LABELS['conversion_funnel'],
        'summary': {
            'total_applied': total_applied,
            'shortlisted': shortlisted_count,
            'interviews': interview_count,
            'offers': offer_count,
            'joined': joined_count,
            'not_selected': not_selected_count,
            'overall_conversion_rate': _pct(joined_count, total_applied),
        },
        'stages': stages,
    }


def build_time_to_hire_report(start_date=None, end_date=None):
    """Calculate average, min, max days from application creation to joining and offer."""
    apps = _filter_by_created_date(
        JobApplication.objects.select_related('vacancy', 'vacancy__centre'),
        start_date,
        end_date,
    )

    hired_apps = list(apps.filter(Q(status='joined') | Q(joining_status='joined')))
    hire_days_list = []
    by_vacancy = {}

    for app in hired_apps:
        created_day = app.created_at.date()
        end_day = app.joining_date or app.updated_at.date()
        days = max(0, (end_day - created_day).days)
        hire_days_list.append(days)

        vac_key = str(app.vacancy_id)
        if vac_key not in by_vacancy:
            by_vacancy[vac_key] = {
                'vacancy_title': app.vacancy.title,
                'centre_name': app.vacancy.centre.centre_name if app.vacancy.centre else 'TheraLink Direct',
                'hires': 0,
                'days': [],
            }
        by_vacancy[vac_key]['hires'] += 1
        by_vacancy[vac_key]['days'].append(days)

    offer_days_list = []
    for app in apps.filter(offer_issued_at__isnull=False):
        offer_days_list.append(max(0, (app.offer_issued_at.date() - app.created_at.date()).days))

    vacancy_breakdown = []
    for item in by_vacancy.values():
        avg_vac_days = round(sum(item['days']) / len(item['days']), 1) if item['days'] else 0.0
        vacancy_breakdown.append({
            'vacancy_title': item['vacancy_title'],
            'centre_name': item['centre_name'],
            'hires': item['hires'],
            'avg_days_to_hire': avg_vac_days,
            'min_days': min(item['days']),
            'max_days': max(item['days']),
        })
    vacancy_breakdown.sort(key=lambda x: (-x['hires'], x['avg_days_to_hire']))

    total_hires = len(hire_days_list)
    return {
        'report_type': 'time_to_hire',
        'title': REPORT_LABELS['time_to_hire'],
        'summary': {
            'total_hires': total_hires,
            'avg_days_to_hire': round(sum(hire_days_list) / total_hires, 1) if total_hires else 0.0,
            'min_days_to_hire': min(hire_days_list) if total_hires else 0,
            'max_days_to_hire': max(hire_days_list) if total_hires else 0,
            'avg_days_to_offer': round(sum(offer_days_list) / len(offer_days_list), 1) if offer_days_list else 0.0,
        },
        'vacancy_breakdown': vacancy_breakdown,
    }


def build_referral_summary_report(start_date=None, end_date=None):
    """Summarize partner referrals, placement conversion, and commission payouts."""
    referrals = _filter_by_created_date(
        TherapistReferral.objects.select_related('partner'),
        start_date,
        end_date,
    )
    commissions = _filter_by_created_date(
        ReferralCommission.objects.select_related('partner'),
        start_date,
        end_date,
    )

    total_referrals = referrals.count()
    placed_referrals = referrals.filter(status='placed').count()

    stage_counts = []
    for code, label in TherapistReferral.STATUS_CHOICES:
        count = referrals.filter(status=code).count()
        stage_counts.append({'stage': label, 'code': code, 'count': count})

    total_commission = Decimal('0.00')
    paid_commission = Decimal('0.00')
    eligible_commission = Decimal('0.00')
    pending_commission = Decimal('0.00')

    partner_map = {}
    for ref in referrals:
        pid = ref.partner_id
        if pid not in partner_map:
            partner_map[pid] = {
                'partner_name': ref.partner.company_name,
                'referrals': 0,
                'placed': 0,
                'commission_amount': Decimal('0.00'),
            }
        partner_map[pid]['referrals'] += 1
        if ref.status == 'placed':
            partner_map[pid]['placed'] += 1

    for comm in commissions:
        amt = comm.amount or Decimal('0.00')
        total_commission += amt
        if comm.status == 'paid':
            paid_commission += amt
        elif comm.status == 'eligible':
            eligible_commission += amt
        else:
            pending_commission += amt

        pid = comm.partner_id
        if pid not in partner_map:
            partner_map[pid] = {
                'partner_name': comm.partner.company_name,
                'referrals': 0,
                'placed': 0,
                'commission_amount': Decimal('0.00'),
            }
        partner_map[pid]['commission_amount'] += amt

    partner_breakdown = [
        {
            'partner_name': row['partner_name'],
            'referrals': row['referrals'],
            'placed': row['placed'],
            'conversion_rate': _pct(row['placed'], row['referrals']),
            'commission_amount': float(row['commission_amount']),
        }
        for row in partner_map.values()
    ]
    partner_breakdown.sort(key=lambda x: (-x['referrals'], -x['placed']))

    return {
        'report_type': 'referral_summary',
        'title': REPORT_LABELS['referral_summary'],
        'summary': {
            'total_referrals': total_referrals,
            'placed_referrals': placed_referrals,
            'referral_conversion_rate': _pct(placed_referrals, total_referrals),
            'total_commission': float(total_commission),
            'paid_commission': float(paid_commission),
            'eligible_commission': float(eligible_commission),
            'pending_commission': float(pending_commission),
        },
        'stage_counts': stage_counts,
        'partner_breakdown': partner_breakdown,
    }


def build_operations_overview_report(start_date=None, end_date=None):
    """High-level platform activity metrics across vacancies, users, inquiries, and support."""
    vacancies = _filter_by_created_date(Vacancy.objects.all(), start_date, end_date)
    inquiries = _filter_by_created_date(Inquiry.objects.all(), start_date, end_date)
    tickets = _filter_by_created_date(SupportTicket.objects.all(), start_date, end_date)
    partner_tickets = _filter_by_created_date(PartnerSupportTicket.objects.all(), start_date, end_date)
    apps = _filter_by_created_date(JobApplication.objects.all(), start_date, end_date)

    therapists = _filter_by_created_date(TherapistProfile.objects.all(), start_date, end_date)
    centres = _filter_by_created_date(CentreProfile.objects.all(), start_date, end_date)
    partners = _filter_by_created_date(PartnerProfile.objects.all(), start_date, end_date)

    open_tickets = tickets.exclude(status__in=['resolved', 'closed']).count() + partner_tickets.exclude(status='resolved').count()
    total_tickets = tickets.count() + partner_tickets.count()

    metrics = [
        {'metric': 'Active Vacancies', 'value': vacancies.filter(status='active').count()},
        {'metric': 'Pending Vacancy Approvals', 'value': vacancies.filter(approval_status='pending').count()},
        {'metric': 'Total Applications', 'value': apps.count()},
        {'metric': 'Total Hires (Joined)', 'value': apps.filter(Q(status='joined') | Q(joining_status='joined')).count()},
        {'metric': 'Verified Therapists', 'value': therapists.filter(is_verified=True).count()},
        {'metric': 'Verified Centres', 'value': centres.filter(is_verified=True).count()},
        {'metric': 'Approved Partners', 'value': partners.filter(verification_status='verified').count()},
        {'metric': 'Total Inquiries', 'value': inquiries.count()},
        {'metric': 'Open Support Tickets', 'value': open_tickets},
        {'metric': 'Total Support Tickets', 'value': total_tickets},
    ]

    return {
        'report_type': 'operations_overview',
        'title': REPORT_LABELS['operations_overview'],
        'summary': {
            'active_vacancies': metrics[0]['value'],
            'pending_vacancy_approvals': metrics[1]['value'],
            'total_applications': metrics[2]['value'],
            'total_hires': metrics[3]['value'],
            'verified_therapists': metrics[4]['value'],
            'verified_centres': metrics[5]['value'],
            'approved_partners': metrics[6]['value'],
            'total_inquiries': metrics[7]['value'],
            'open_support_tickets': open_tickets,
            'total_support_tickets': total_tickets,
        },
        'metrics': metrics,
    }


def generate_report(report_type='conversion_funnel', start_date=None, end_date=None):
    """Dispatch report generation by type."""
    if report_type not in REPORT_TYPES:
        raise ValueError(f"Unsupported report_type: {report_type}")

    if report_type == 'conversion_funnel':
        payload = build_conversion_funnel_report(start_date, end_date)
    elif report_type == 'time_to_hire':
        payload = build_time_to_hire_report(start_date, end_date)
    elif report_type == 'referral_summary':
        payload = build_referral_summary_report(start_date, end_date)
    else:
        payload = build_operations_overview_report(start_date, end_date)

    payload['start_date'] = start_date.isoformat() if start_date else None
    payload['end_date'] = end_date.isoformat() if end_date else None
    payload['generated_at'] = timezone.now().isoformat()
    return payload


def _extract_tabular_rows(report_data):
    """Return (headers, rows) for CSV/PDF export."""
    rtype = report_data['report_type']
    if rtype == 'conversion_funnel':
        headers = ['Stage', 'Count', 'Conversion from Applied (%)', 'Step Conversion (%)']
        rows = [
            [s['stage'], str(s['count']), f"{s['conversion_from_applied']}%", f"{s['step_conversion']}%"]
            for s in report_data.get('stages', [])
        ]
        return headers, rows

    if rtype == 'time_to_hire':
        headers = ['Vacancy', 'Centre', 'Hires', 'Avg Days', 'Min Days', 'Max Days']
        rows = [
            [
                row['vacancy_title'],
                row['centre_name'],
                str(row['hires']),
                str(row['avg_days_to_hire']),
                str(row['min_days']),
                str(row['max_days']),
            ]
            for row in report_data.get('vacancy_breakdown', [])
        ]
        if not rows:
            summary = report_data.get('summary', {})
            rows = [['All Vacancies', 'All Centres', str(summary.get('total_hires', 0)), str(summary.get('avg_days_to_hire', 0.0)), str(summary.get('min_days_to_hire', 0)), str(summary.get('max_days_to_hire', 0))]]
        return headers, rows

    if rtype == 'referral_summary':
        headers = ['Partner', 'Referrals', 'Placed', 'Conversion (%)', 'Commission (INR)']
        rows = [
            [
                row['partner_name'],
                str(row['referrals']),
                str(row['placed']),
                f"{row['conversion_rate']}%",
                f"{row['commission_amount']:.2f}",
            ]
            for row in report_data.get('partner_breakdown', [])
        ]
        if not rows:
            rows = [
                [s['stage'], str(s['count']), '-', '-', '-']
                for s in report_data.get('stage_counts', [])
            ]
        return headers, rows

    headers = ['Metric', 'Value']
    rows = [[m['metric'], str(m['value'])] for m in report_data.get('metrics', [])]
    return headers, rows


def build_report_csv(report_data):
    """Render report payload as CSV text."""
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(['Report', report_data['title']])
    writer.writerow(['Start Date', report_data.get('start_date') or 'All'])
    writer.writerow(['End Date', report_data.get('end_date') or 'All'])
    writer.writerow(['Generated At', report_data.get('generated_at', '')])
    writer.writerow([])

    writer.writerow(['Summary Metric', 'Value'])
    for key, val in report_data.get('summary', {}).items():
        writer.writerow([key.replace('_', ' ').title(), val])
    writer.writerow([])

    headers, rows = _extract_tabular_rows(report_data)
    writer.writerow(headers)
    for row in rows:
        writer.writerow(row)
    return buf.getvalue()


def _pdf_escape(text):
    return str(text).replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')


def build_report_pdf(report_data):
    """Generate a valid single-page PDF 1.4 document with zero external dependencies."""
    lines = [
        f"TheraLink Report: {report_data['title']}",
        f"Date Range: {report_data.get('start_date') or 'All'} to {report_data.get('end_date') or 'All'}",
        f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}",
        "",
        "SUMMARY",
    ]
    for key, val in report_data.get('summary', {}).items():
        lines.append(f"- {key.replace('_', ' ').title()}: {val}")

    lines.append("")
    lines.append("DETAILS")
    headers, rows = _extract_tabular_rows(report_data)
    lines.append(" | ".join(headers))
    for row in rows[:28]:
        lines.append(" | ".join(row)[:95])

    stream_cmds = ["BT", "/F1 11 Tf", "50 760 Td", "15 TL"]
    for idx, line in enumerate(lines):
        escaped = _pdf_escape(line)
        if idx == 0:
            stream_cmds.append(f"({escaped}) Tj")
        else:
            stream_cmds.append(f"T* ({escaped}) Tj")
    stream_cmds.append("ET")
    stream_bytes = "\n".join(stream_cmds).encode("latin-1", errors="replace")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
        b"4 0 obj\n<< /Length " + str(len(stream_bytes)).encode("ascii") + b" >>\nstream\n" + stream_bytes + b"\nendstream\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ]

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(pdf))
        pdf.extend(obj)

    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    pdf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))

    pdf.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii")
    )
    return bytes(pdf)
