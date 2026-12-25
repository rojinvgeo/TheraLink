import razorpay
from django.conf import settings


def get_razorpay_client():
    return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))


def refund_razorpay_payment(payment_id, amount_paise=None):
    """Issue a Razorpay refund when configured, or return a local test-mode refund record."""
    key_id = getattr(settings, 'RAZORPAY_KEY_ID', '') or ''
    key_secret = getattr(settings, 'RAZORPAY_KEY_SECRET', '') or ''
    if not payment_id or str(payment_id).startswith('pay_local_') or not (key_id and key_secret):
        return {'id': f"rfnd_local_{payment_id or 'adj'}", 'status': 'processed'}

    client = get_razorpay_client()
    payload = {'amount': amount_paise} if amount_paise else {}
    return client.payment.refund(payment_id, payload)
