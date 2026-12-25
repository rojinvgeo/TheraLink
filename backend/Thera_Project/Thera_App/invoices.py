from decimal import Decimal
from django.utils import timezone
from .models import Invoice


def generate_next_invoice_numbers():
    """Generate sequential GST invoice and payment receipt numbers."""
    year = timezone.now().year
    seq = Invoice.objects.count() + 1
    while True:
        inv_no = f"TL-INV-{year}-{seq:04d}"
        rcpt_no = f"TL-RCPT-{year}-{seq:04d}"
        if not Invoice.objects.filter(invoice_number=inv_no).exists():
            return inv_no, rcpt_no
        seq += 1


def create_invoice_for_payment(
    *,
    user,
    description,
    subtotal,
    gst_rate=Decimal('18.00'),
    gst_amount=None,
    total_amount=None,
    platform_payment=None,
    centre_payment=None,
    razorpay_payment=None,
    customer_name='',
    customer_email='',
    billing_address='',
    customer_gstin='',
):
    """Idempotently create a GST Invoice & Receipt for a captured payment."""
    if platform_payment is not None:
        existing = Invoice.objects.filter(platform_payment=platform_payment).first()
        if existing:
            return existing
    if centre_payment is not None:
        existing = Invoice.objects.filter(centre_payment=centre_payment).first()
        if existing:
            return existing
    if razorpay_payment is not None:
        existing = Invoice.objects.filter(razorpay_payment=razorpay_payment).first()
        if existing:
            return existing

    subtotal_dec = Decimal(subtotal)
    gst_rate_dec = Decimal(gst_rate)
    gst_dec = (
        Decimal(gst_amount)
        if gst_amount is not None
        else (subtotal_dec * gst_rate_dec / Decimal('100')).quantize(Decimal('0.01'))
    )
    total_dec = Decimal(total_amount) if total_amount is not None else (subtotal_dec + gst_dec)

    inv_no, rcpt_no = generate_next_invoice_numbers()
    resolved_name = (
        customer_name
        or f"{user.first_name} {user.last_name}".strip()
        or user.email
        or user.username
    )
    resolved_email = customer_email or user.email or user.username

    return Invoice.objects.create(
        user=user,
        platform_payment=platform_payment,
        centre_payment=centre_payment,
        razorpay_payment=razorpay_payment,
        invoice_number=inv_no,
        receipt_number=rcpt_no,
        customer_name=resolved_name,
        customer_email=resolved_email,
        billing_address=billing_address or '',
        customer_gstin=(customer_gstin or '').strip().upper(),
        description=description,
        subtotal=subtotal_dec,
        gst_rate=gst_rate_dec,
        gst_amount=gst_dec,
        total_amount=total_dec,
    )


def _pdf_escape(text):
    return str(text).replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')


def build_invoice_pdf(invoice):
    """Render a valid single-page GST Invoice & Receipt PDF 1.4 document."""
    issued_str = invoice.issued_at.strftime('%Y-%m-%d %H:%M UTC')
    lines = [
        "TheraLink Tax Invoice & Payment Receipt",
        "TheraLink Healthcare Solutions Pvt. Ltd. | GSTIN: 29AABCT1234F1Z5",
        "",
        f"Invoice Number: {invoice.invoice_number}",
        f"Receipt Number: {invoice.receipt_number}",
        f"Issued Date:    {issued_str}",
        "Payment Status: PAID",
        "",
        "BILLED TO",
        f"Customer: {invoice.customer_name}",
        f"Email:    {invoice.customer_email}",
    ]
    if invoice.customer_gstin:
        lines.append(f"Customer GSTIN: {invoice.customer_gstin}")
    if invoice.billing_address:
        lines.append(f"Billing Address: {invoice.billing_address[:80]}")

    lines.extend([
        "",
        "LINE ITEM & GST BREAKDOWN",
        f"Description: {invoice.description}",
        f"Subtotal:    INR {invoice.subtotal:.2f}",
        f"GST ({invoice.gst_rate:.0f}%):   INR {invoice.gst_amount:.2f}",
        f"Total Paid:  INR {invoice.total_amount:.2f}",
        "",
        "This is a computer-generated GST invoice and payment receipt.",
    ])

    stream_cmds = ["BT", "/F1 11 Tf", "50 760 Td", "16 TL"]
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


def build_commission_statement_pdf(payout):
    """Render a valid single-page Partner Commission Statement PDF 1.4."""
    paid_date = payout.updated_at.strftime('%Y-%m-%d %H:%M UTC')
    lines = [
        "TheraLink Partner Commission Statement",
        "TheraLink Healthcare Solutions Pvt. Ltd.",
        "",
        f"Statement ID:  CS-{str(payout.id)[:8].upper()}",
        f"Partner:       {payout.partner.company_name}",
        f"Partner Email: {payout.partner.user.email}",
        f"Status:        {payout.get_status_display()}",
        f"Date:          {paid_date}",
        "",
        "PAYOUT DETAILS",
        f"Amount:           INR {payout.amount:.2f}",
        f"Method:           {payout.get_payout_method_display()}",
        f"Payout Details:   {payout.payout_details}",
        f"Transfer Ref:     {payout.reference_number or 'Pending'}",
        "",
        "This is a computer-generated partner commission statement.",
    ]

    stream_cmds = ["BT", "/F1 11 Tf", "50 760 Td", "16 TL"]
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
