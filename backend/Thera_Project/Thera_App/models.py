import secrets
import uuid
from decimal import Decimal
from django.db import models
from django.core.exceptions import ValidationError

class Vacancy(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('active', 'Active'),
        ('closed', 'Closed'),
        ('archived', 'Archived'),
    ]

    APPROVAL_STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('changes_requested', 'Changes Requested'),
        ('rejected', 'Rejected'),
    ]

    EMPLOYMENT_TYPES = [
        ('full_time', 'Full Time'),
        ('part_time', 'Part Time'),
        ('contract', 'Contract'),
        ('temporary', 'Temporary'),
        ('other', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    partner = models.ForeignKey(
        'PartnerProfile',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='vacancies',
    )
    centre = models.ForeignKey(
        'CentreProfile',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='vacancies',
    )
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    approval_status = models.CharField(max_length=20, choices=APPROVAL_STATUS_CHOICES, default='approved')
    approval_notes = models.TextField(blank=True, default='')
    location = models.CharField(max_length=255, blank=True, null=True)
    employment_type = models.CharField(max_length=20, choices=EMPLOYMENT_TYPES, blank=True, null=True)
    specialisation = models.CharField(max_length=150, blank=True, null=True)
    salary_range = models.CharField(max_length=150, blank=True, null=True)
    experience_required = models.CharField(max_length=150, blank=True, null=True)
    is_featured = models.BooleanField(default=False)
    summary = models.TextField()
    description = models.TextField(blank=True, null=True)
    requirements = models.TextField(blank=True, null=True)
    posted_at = models.DateTimeField(blank=True, null=True)
    closes_at = models.DateTimeField(blank=True, null=True)
    display_order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', '-posted_at', '-created_at']

    def __str__(self):
        return f"{self.title} ({self.get_status_display()})"


class Inquiry(models.Model):
    INQUIRY_TYPES = [
        ('organization', 'Healthcare Organization / Clinic / Provider'),
        ('family', 'Family / Caregiver / Individual Client'),
        ('therapist', 'Qualified Therapist (Joining Talent Pool)'),
        ('other', 'Other General Inquiry'),
    ]

    STATUS_CHOICES = [
        ('new', 'New'),
        ('qualified', 'Qualified'),
        ('unqualified', 'Unqualified'),
        ('contacted', 'Contacted'),
        ('closed', 'Closed'),
    ]

    CONTACT_METHODS = [
        ('email', 'Email'),
        ('phone', 'Phone'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    inquiry_type = models.CharField(max_length=20, choices=INQUIRY_TYPES, default='other')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    
    name = models.CharField(max_length=255)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True)
    
    organization_name = models.CharField(max_length=255, blank=True, null=True)
    role_or_profession = models.CharField(max_length=255, blank=True, null=True)
    location = models.CharField(max_length=255, blank=True, null=True)
    
    preferred_contact_method = models.CharField(max_length=10, choices=CONTACT_METHODS, default='email')
    therapist_type_needed = models.CharField(max_length=255, blank=True, null=True)
    message = models.TextField()
    
    consent = models.BooleanField(default=False)
    internal_notes = models.TextField(blank=True, null=True)
    
    # Vacancy context (both foreign key relationship and text fallback context)
    vacancy = models.ForeignKey(Vacancy, on_delete=models.SET_NULL, blank=True, null=True, related_name='inquiries')
    vacancy_context = models.CharField(max_length=255, blank=True, null=True)
    referred_by = models.ForeignKey('PartnerProfile', on_delete=models.SET_NULL, blank=True, null=True, related_name='referred_inquiries')
    referral_code_used = models.CharField(max_length=20, blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Inquiries"
        ordering = ['-created_at']

    def clean(self):
        super().clean()
        if not self.email and not self.phone:
            raise ValidationError("At least one contact method (Email or Phone) is required.")

    def __str__(self):
        return f"{self.name} - {self.get_inquiry_type_display()} ({self.status})"


def generate_partner_referral_code():
    """Generate a unique TLP-XXXXXX referral code for a recruitment partner."""
    return f"TLP-{secrets.token_hex(3).upper()}"


class PartnerProfile(models.Model):
    VERIFICATION_STATUS_CHOICES = [
        ('pending', 'Pending Verification'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]

    user = models.OneToOneField('auth.User', on_delete=models.CASCADE, related_name='partner_profile')
    phone_number = models.CharField(max_length=50)
    company_name = models.CharField(max_length=255)
    website = models.CharField(max_length=255, blank=True, null=True)
    country = models.CharField(max_length=100, default='India')
    referral_code = models.CharField(max_length=20, unique=True, blank=True, null=True)
    verification_status = models.CharField(
        max_length=20,
        choices=VERIFICATION_STATUS_CHOICES,
        default='pending',
    )
    verification_notes = models.TextField(blank=True, default='')
    is_verified = models.BooleanField(default=False)
    verified_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Recruitment Partner Details"
        verbose_name_plural = "Recruitment Partner Details"

    def save(self, *args, **kwargs):
        if not self.referral_code:
            code = generate_partner_referral_code()
            while PartnerProfile.objects.filter(referral_code=code).exists():
                code = generate_partner_referral_code()
            self.referral_code = code
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.company_name} ({self.user.email})"


class PartnerSubscription(models.Model):
    partner = models.OneToOneField(PartnerProfile, on_delete=models.CASCADE, related_name='subscription')
    plan_name = models.CharField(max_length=100, default='3-Year Partner Plan')
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=2500.00)
    is_active = models.BooleanField(default=False)
    start_date = models.DateTimeField(blank=True, null=True)
    expiry_date = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Recruitment Partner Subscription"
        verbose_name_plural = "Recruitment Partner Subscriptions"

    def __str__(self):
        return f"{self.partner.company_name} - {self.plan_name} (Active: {self.is_active})"


class RazorpayPayment(models.Model):
    STATUS_CHOICES = [
        ('created', 'Created'),
        ('captured', 'Captured'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]

    partner = models.ForeignKey(PartnerProfile, on_delete=models.CASCADE, related_name='payments')
    order_id = models.CharField(max_length=255, unique=True)
    payment_id = models.CharField(max_length=255, blank=True, null=True)
    signature = models.CharField(max_length=255, blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=2500.00)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='created')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Razorpay Payment Log"
        verbose_name_plural = "Razorpay Payment Logs"

    def __str__(self):
        return f"Order: {self.order_id} ({self.status})"


class Candidate(models.Model):
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('placed', 'Placed'),
        ('unavailable', 'Unavailable'),
    ]

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=30)
    job_role = models.CharField(max_length=100)
    location = models.CharField(max_length=100)
    experience_years = models.IntegerField(default=0)
    skills = models.TextField(help_text="Comma-separated list of skills")
    bio = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='available')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Candidate Profile"
        verbose_name_plural = "Candidate Profiles"

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.job_role})"


class CandidateRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    partner = models.ForeignKey(PartnerProfile, on_delete=models.CASCADE, related_name='candidate_requests')
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, related_name='requests')
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='pending')
    request_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Partner Candidate Request"
        verbose_name_plural = "Partner Candidate Requests"
        unique_together = ('partner', 'candidate')

    def __str__(self):
        return f"Request by {self.partner.company_name} for {self.candidate.first_name} ({self.status})"


class Testimonial(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150)
    role = models.CharField(max_length=150)
    quote = models.TextField()
    is_approved = models.BooleanField(default=False)
    display_order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', '-created_at']

    def __str__(self):
        return f"{self.name} ({self.role})"


class PartnerCentre(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    location = models.CharField(max_length=255)
    logo_url = models.URLField(blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    display_order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', '-created_at']

    def __str__(self):
        return f"{self.name} - {self.location}"


class FAQ(models.Model):
    CATEGORY_CHOICES = [
        ('therapists', 'Therapists'),
        ('centres', 'Child Development Centres'),
        ('partners', 'Referral Partners'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    question = models.CharField(max_length=255)
    answer = models.TextField()
    display_order = models.IntegerField(default=0)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"
        ordering = ['category', 'display_order', 'created_at']

    def __str__(self):
        return f"[{self.get_category_display()}] {self.question}"


class BlogArticle(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    category = models.CharField(max_length=100)
    summary = models.TextField()
    content = models.TextField()
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_at', '-created_at']

    def __str__(self):
        return self.title


class TherapistProfile(models.Model):
    VERIFICATION_STATUS_CHOICES = [
        ('unverified', 'Unverified'),
        ('pending', 'Pending Verification'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]

    user = models.OneToOneField('auth.User', on_delete=models.CASCADE, related_name='therapist_profile')
    phone_number = models.CharField(max_length=50)
    location = models.CharField(max_length=150, blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    qualifications = models.CharField(max_length=255, blank=True, null=True)
    specialisations = models.CharField(max_length=255, blank=True, null=True)
    experience_years = models.PositiveIntegerField(default=0)
    experience_details = models.TextField(blank=True, null=True)
    license_number = models.CharField(max_length=150, blank=True, null=True)
    current_employment = models.CharField(max_length=255, blank=True, null=True)
    expected_salary = models.CharField(max_length=100, blank=True, null=True)
    preferred_location = models.CharField(max_length=150, blank=True, null=True)
    preferred_job_type = models.CharField(max_length=20, choices=Vacancy.EMPLOYMENT_TYPES, blank=True, null=True)
    notice_period = models.CharField(max_length=100, blank=True, null=True)
    photo = models.FileField(upload_to='therapists/photos/', blank=True, null=True)
    resume = models.FileField(upload_to='therapists/resumes/', blank=True, null=True)
    share_resume_with_centres = models.BooleanField(default=False)
    verification_status = models.CharField(
        max_length=20,
        choices=VERIFICATION_STATUS_CHOICES,
        default='pending',
    )
    verification_notes = models.TextField(blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    verified_at = models.DateTimeField(blank=True, null=True)
    referred_by = models.ForeignKey(
        PartnerProfile,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='referred_therapists',
    )
    referral_code_used = models.CharField(max_length=20, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Therapist Profile"
        verbose_name_plural = "Therapist Profiles"

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.email} (Verified: {self.is_verified})"


class TherapistCertificate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    therapist = models.ForeignKey(TherapistProfile, on_delete=models.CASCADE, related_name='certificates')
    title = models.CharField(max_length=255)
    file = models.FileField(upload_to='therapists/certificates/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.title} ({self.therapist.user.email})"


class TherapistOTP(models.Model):
    CHANNEL_CHOICES = [
        ('email', 'Email'),
        ('phone', 'Phone'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    therapist = models.ForeignKey(TherapistProfile, on_delete=models.CASCADE, related_name='otps')
    channel = models.CharField(max_length=10, choices=CHANNEL_CHOICES, default='email')
    code = models.CharField(max_length=6)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"OTP for {self.therapist.user.email} ({self.channel})"


class SavedJob(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    therapist = models.ForeignKey(TherapistProfile, on_delete=models.CASCADE, related_name='saved_jobs')
    vacancy = models.ForeignKey(Vacancy, on_delete=models.CASCADE, related_name='saved_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('therapist', 'vacancy')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.therapist.user.email} saved {self.vacancy.title}"


class JobApplication(models.Model):
    STATUS_CHOICES = [
        ('submitted', 'Applied'),
        ('shortlisted', 'Shortlisted'),
        ('interview_scheduled', 'Interview Scheduled'),
        ('selected', 'Selected'),
        ('offer_issued', 'Offer Issued'),
        ('joined', 'Joined'),
        ('not_selected', 'Not Selected'),
    ]

    INTERVIEW_MODE_CHOICES = [
        ('in_person', 'In Person'),
        ('video', 'Video Call'),
        ('phone', 'Phone Call'),
    ]

    OFFER_STATUS_CHOICES = [
        ('not_issued', 'Not Issued'),
        ('issued', 'Issued'),
        ('accepted', 'Accepted'),
        ('declined', 'Declined'),
    ]

    JOINING_STATUS_CHOICES = [
        ('not_confirmed', 'Not Confirmed'),
        ('confirmed', 'Confirmed'),
        ('joined', 'Joined'),
        ('did_not_join', 'Did Not Join'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    therapist = models.ForeignKey(TherapistProfile, on_delete=models.CASCADE, related_name='job_applications')
    vacancy = models.ForeignKey(Vacancy, on_delete=models.CASCADE, related_name='applications')
    cover_note = models.TextField(blank=True, null=True)
    resume_snapshot = models.CharField(max_length=500, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='submitted')

    interview_scheduled_at = models.DateTimeField(blank=True, null=True)
    interview_mode = models.CharField(max_length=20, choices=INTERVIEW_MODE_CHOICES, blank=True)
    interview_location = models.CharField(max_length=300, blank=True)
    interview_instructions = models.TextField(blank=True)

    offer_status = models.CharField(
        max_length=20, choices=OFFER_STATUS_CHOICES, default='not_issued'
    )
    offer_role = models.CharField(max_length=255, blank=True)
    offer_compensation = models.CharField(max_length=150, blank=True)
    offer_notes = models.TextField(blank=True)
    offer_issued_at = models.DateTimeField(blank=True, null=True)
    offer_responded_at = models.DateTimeField(blank=True, null=True)
    joining_status = models.CharField(
        max_length=20, choices=JOINING_STATUS_CHOICES, default='not_confirmed'
    )
    joining_date = models.DateField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('therapist', 'vacancy')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.therapist.user.email} -> {self.vacancy.title} ({self.status})"


class JobAlertPreference(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    therapist = models.OneToOneField(
        TherapistProfile,
        on_delete=models.CASCADE,
        related_name='job_alert_preference',
    )
    is_enabled = models.BooleanField(default=False)
    preferred_roles = models.JSONField(default=list, blank=True)
    preferred_locations = models.JSONField(default=list, blank=True)
    preferred_job_types = models.JSONField(default=list, blank=True)
    email_alerts = models.BooleanField(default=True)
    whatsapp_alerts = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Job Alert Preference"
        verbose_name_plural = "Job Alert Preferences"

    def matches_vacancy(self, vacancy):
        if vacancy.status != 'active':
            return False
        if self.preferred_job_types:
            if vacancy.employment_type not in self.preferred_job_types:
                return False
        if self.preferred_locations:
            vacancy_loc = (vacancy.location or '').lower()
            if not any(loc.strip().lower() in vacancy_loc for loc in self.preferred_locations if loc and loc.strip()):
                return False
        if self.preferred_roles:
            role_haystack = f"{vacancy.title or ''} {vacancy.specialisation or ''}".lower()
            if not any(role.strip().lower() in role_haystack for role in self.preferred_roles if role and role.strip()):
                return False
        return True

    def __str__(self):
        return f"Job Alerts for {self.therapist.user.email} (Enabled: {self.is_enabled})"


class CentreProfile(models.Model):
    VERIFICATION_STATUS_CHOICES = [
        ('pending', 'Pending Verification'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]

    user = models.OneToOneField('auth.User', on_delete=models.CASCADE, related_name='centre_profile')
    centre_name = models.CharField(max_length=255)
    contact_person = models.CharField(max_length=255, blank=True, default='')
    phone_number = models.CharField(max_length=50)
    location = models.CharField(max_length=255)
    address = models.TextField(blank=True, default='')
    website = models.URLField(blank=True, default='')
    description = models.TextField(blank=True, default='')
    specialties = models.CharField(max_length=255, blank=True, default='')
    logo = models.FileField(upload_to='centres/logos/', blank=True, null=True)
    verification_status = models.CharField(
        max_length=20,
        choices=VERIFICATION_STATUS_CHOICES,
        default='pending',
    )
    verification_notes = models.TextField(blank=True, default='')
    is_verified = models.BooleanField(default=False)
    verified_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Centre Profile"
        verbose_name_plural = "Centre Profiles"

    def __str__(self):
        return f"{self.centre_name} (Verified: {self.is_verified})"


class CentreShortlist(models.Model):
    centre = models.ForeignKey(CentreProfile, on_delete=models.CASCADE, related_name='shortlists')
    therapist = models.ForeignKey(TherapistProfile, on_delete=models.CASCADE, related_name='shortlisted_by')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('centre', 'therapist')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.centre.centre_name} -> {self.therapist}"


class Interview(models.Model):
    OUTCOME_CHOICES = [
        ('pending', 'Pending Feedback'),
        ('recommended', 'Recommended'),
        ('hold', 'On Hold'),
        ('not_recommended', 'Not Recommended'),
    ]

    application = models.ForeignKey(
        JobApplication,
        on_delete=models.CASCADE,
        related_name='interviews',
    )
    vacancy = models.ForeignKey(
        Vacancy,
        on_delete=models.CASCADE,
        related_name='interviews',
    )
    therapist = models.ForeignKey(
        TherapistProfile,
        on_delete=models.CASCADE,
        related_name='interviews',
    )
    scheduled_at = models.DateTimeField()
    mode = models.CharField(
        max_length=20,
        choices=JobApplication.INTERVIEW_MODE_CHOICES,
        default='video',
    )
    location_or_link = models.CharField(max_length=500, blank=True, default='')
    instructions = models.TextField(blank=True, default='')
    feedback = models.TextField(blank=True, default='')
    rating = models.PositiveSmallIntegerField(blank=True, null=True)
    outcome = models.CharField(
        max_length=30,
        choices=OUTCOME_CHOICES,
        default='pending',
    )
    feedback_submitted_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-scheduled_at', '-created_at']

    def __str__(self):
        return f"Interview: {self.therapist} for {self.vacancy.title} ({self.scheduled_at})"


class CentreSubscription(models.Model):
    centre = models.OneToOneField(
        CentreProfile,
        on_delete=models.CASCADE,
        related_name='subscription',
    )
    plan_name = models.CharField(max_length=100, default='Annual Centre Hiring Plan')
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=4999.00)
    is_active = models.BooleanField(default=False)
    start_date = models.DateTimeField(blank=True, null=True)
    expiry_date = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Centre Subscription'
        verbose_name_plural = 'Centre Subscriptions'

    def __str__(self):
        return f"{self.centre.centre_name} - {self.plan_name} (Active: {self.is_active})"


class CentrePayment(models.Model):
    STATUS_CHOICES = [
        ('created', 'Created'),
        ('captured', 'Captured'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]

    centre = models.ForeignKey(
        CentreProfile,
        on_delete=models.CASCADE,
        related_name='payments',
    )
    subscription = models.ForeignKey(
        CentreSubscription,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payments',
    )
    invoice_number = models.CharField(max_length=50, unique=True)
    plan_name = models.CharField(max_length=100, default='Annual Centre Hiring Plan')
    order_id = models.CharField(max_length=255, unique=True)
    payment_id = models.CharField(max_length=255, blank=True, null=True)
    signature = models.CharField(max_length=255, blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=4999.00)
    gst_rate = models.DecimalField(max_digits=5, decimal_places=2, default=18.00)
    gst_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=4999.00)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='created')
    paid_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Centre Payment'
        verbose_name_plural = 'Centre Payments'

    def __str__(self):
        return f"{self.invoice_number} - {self.centre.centre_name} ({self.status})"


class RecruitmentRequest(models.Model):
    URGENCY_CHOICES = [
        ('standard', 'Standard'),
        ('urgent', 'Urgent'),
        ('critical', 'Critical'),
    ]
    STATUS_CHOICES = [
        ('submitted', 'Submitted'),
        ('in_review', 'In Review'),
        ('sourcing', 'Sourcing Candidates'),
        ('fulfilled', 'Fulfilled'),
        ('closed', 'Closed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    centre = models.ForeignKey(
        CentreProfile,
        on_delete=models.CASCADE,
        related_name='recruitment_requests',
    )
    role = models.CharField(max_length=200)
    urgency = models.CharField(max_length=20, choices=URGENCY_CHOICES, default='standard')
    headcount = models.PositiveIntegerField(default=1)
    notes = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='submitted')
    is_paid = models.BooleanField(default=False)
    admin_notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.centre.centre_name}: {self.role} x{self.headcount} ({self.status})"


class TherapistReferral(models.Model):
    STATUS_CHOICES = [
        ('referred', 'Referred'),
        ('application_received', 'Application Received'),
        ('shortlisted', 'Shortlisted'),
        ('interviewing', 'Interviewing'),
        ('selected', 'Selected'),
        ('placed', 'Placed'),
        ('closed', 'Closed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    partner = models.ForeignKey(PartnerProfile, on_delete=models.CASCADE, related_name='referrals')
    therapist = models.ForeignKey(
        TherapistProfile,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='partner_referrals',
    )
    vacancy = models.ForeignKey(
        Vacancy,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='partner_referrals',
    )
    candidate_name = models.CharField(max_length=255)
    candidate_email = models.EmailField()
    candidate_phone = models.CharField(max_length=50)
    specialisation = models.CharField(max_length=255, blank=True, default='')
    experience_years = models.PositiveIntegerField(default=0)
    resume = models.FileField(upload_to='referrals/resumes/', blank=True, null=True)
    notes = models.TextField(blank=True, default='')
    consent_confirmed = models.BooleanField(default=False)
    consent_proof = models.CharField(max_length=255, blank=True, default='')
    consent_timestamp = models.DateTimeField(blank=True, null=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='referred')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.candidate_name} via {self.partner.company_name} ({self.status})"


from django.db.models.signals import post_save
from django.dispatch import receiver


_APPLICATION_TO_REFERRAL_STATUS = {
    'applied': 'application_received',
    'shortlisted': 'shortlisted',
    'interview_scheduled': 'interviewing',
    'selected': 'selected',
    'offer_issued': 'selected',
    'joined': 'placed',
    'rejected': 'closed',
    'withdrawn': 'closed',
}


@receiver(post_save, sender=JobApplication)
def sync_therapist_referral_stage(sender, instance, **kwargs):
    """Keep TherapistReferral stage in sync with JobApplication pipeline updates."""
    mapped = _APPLICATION_TO_REFERRAL_STATUS.get(instance.status)
    if not mapped:
        return
    therapist = instance.therapist
    email = (therapist.user.email or '').strip().lower()
    qs = TherapistReferral.objects.filter(
        models.Q(therapist=therapist) | models.Q(candidate_email__iexact=email)
    )
    vacancy_qs = qs.filter(models.Q(vacancy=instance.vacancy) | models.Q(vacancy__isnull=True))
    for referral in vacancy_qs:
        updates = []
        if referral.therapist_id is None:
            referral.therapist = therapist
            updates.append('therapist')
        if referral.vacancy_id is None:
            referral.vacancy = instance.vacancy
            updates.append('vacancy')
        if referral.status != mapped:
            referral.status = mapped
            updates.append('status')
        if updates:
            updates.append('updated_at')
            referral.save(update_fields=updates)


class ReferralCommission(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Verification'),
        ('eligible', 'Eligible for Payout'),
        ('paid', 'Paid Out'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    partner = models.ForeignKey(PartnerProfile, on_delete=models.CASCADE, related_name='commissions')
    referral = models.OneToOneField(TherapistReferral, on_delete=models.CASCADE, related_name='commission')
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('2500.00'))
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='eligible')
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.partner.company_name} - ₹{self.amount} ({self.status})"


class PayoutRequest(models.Model):
    METHOD_CHOICES = [
        ('upi', 'UPI'),
        ('bank_transfer', 'Bank Transfer'),
    ]
    STATUS_CHOICES = [
        ('requested', 'Requested'),
        ('approved', 'Approved'),
        ('paid', 'Paid'),
        ('rejected', 'Rejected'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    partner = models.ForeignKey(PartnerProfile, on_delete=models.CASCADE, related_name='payout_requests')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payout_method = models.CharField(max_length=20, choices=METHOD_CHOICES, default='upi')
    payout_details = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='requested')
    reference_number = models.CharField(max_length=100, blank=True, default='')
    admin_notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.partner.company_name} payout ₹{self.amount} ({self.status})"


@receiver(post_save, sender=TherapistReferral)
def create_commission_on_placement(sender, instance, **kwargs):
    """Automatically create an eligible ReferralCommission when a referral reaches Placed."""
    if instance.status == 'placed':
        ReferralCommission.objects.get_or_create(
            referral=instance,
            defaults={
                'partner': instance.partner,
                'amount': Decimal('2500.00'),
                'status': 'eligible',
            },
        )


class PartnerSupportTicket(models.Model):
    CATEGORY_CHOICES = [
        ('referrals', 'Referrals'),
        ('payouts', 'Commissions & Payouts'),
        ('account', 'Account & Subscription'),
        ('other', 'Other'),
    ]
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    partner = models.ForeignKey(PartnerProfile, on_delete=models.CASCADE, related_name='support_tickets')
    subject = models.CharField(max_length=255)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='other')
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    assigned_to = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_partner_tickets',
    )
    admin_reply = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.partner.company_name} - {self.subject} ({self.status})"


class InternalRecruiterProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField('auth.User', on_delete=models.CASCADE, related_name='recruiter_profile')
    phone_number = models.CharField(max_length=50, blank=True, default='')
    department = models.CharField(max_length=100, default='Recruitment Operations')
    invited_by = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invited_recruiters',
    )
    can_manage_cms = models.BooleanField(default=False)
    can_manage_support = models.BooleanField(default=True)
    can_manage_crm = models.BooleanField(default=True)
    can_manage_vacancies = models.BooleanField(default=True)
    can_verify_users = models.BooleanField(default=False)
    can_view_logs = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.email} ({self.department})"


class AdminActivityLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    actor = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='admin_activity_logs',
    )
    action = models.CharField(max_length=100)
    target_type = models.CharField(max_length=60)
    target_id = models.CharField(max_length=64, blank=True, default='')
    target_label = models.CharField(max_length=255, blank=True, default='')
    details = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        actor_name = self.actor.email or self.actor.username if self.actor else 'System'
        return f"{actor_name}: {self.action} {self.target_type} ({self.target_label})"


class CommunicationLog(models.Model):
    TARGET_TYPE_CHOICES = [
        ('candidate', 'Candidate'),
        ('therapist', 'Therapist'),
        ('centre', 'Centre'),
        ('inquiry', 'Inquiry'),
    ]
    CHANNEL_CHOICES = [
        ('call', 'Call'),
        ('email', 'Email'),
        ('whatsapp', 'WhatsApp'),
        ('meeting', 'Meeting'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    author = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='communication_logs',
    )
    target_type = models.CharField(max_length=20, choices=TARGET_TYPE_CHOICES)
    target_id = models.CharField(max_length=64)
    target_label = models.CharField(max_length=255, blank=True, default='')
    channel = models.CharField(max_length=20, choices=CHANNEL_CHOICES, default='call')
    summary = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.channel} -> {self.target_type}:{self.target_id}"


class FollowUpReminder(models.Model):
    TARGET_TYPE_CHOICES = CommunicationLog.TARGET_TYPE_CHOICES

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='followup_reminders',
    )
    target_type = models.CharField(max_length=20, choices=TARGET_TYPE_CHOICES)
    target_id = models.CharField(max_length=64)
    target_label = models.CharField(max_length=255, blank=True, default='')
    due_at = models.DateTimeField()
    note = models.TextField()
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['is_completed', 'due_at']

    def __str__(self):
        return f"Reminder ({self.target_type}:{self.target_id}) @ {self.due_at}"


class Announcement(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    message = models.TextField()
    badge = models.CharField(max_length=50, blank=True, default='Update')
    link_url = models.CharField(max_length=255, blank=True, default='')
    is_published = models.BooleanField(default=True)
    display_order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', '-created_at']

    def __str__(self):
        return self.title


class SupportTicket(models.Model):
    CATEGORY_CHOICES = [
        ('general', 'General'),
        ('technical', 'Technical'),
        ('grievance', 'Grievance'),
        ('billing', 'Billing'),
        ('other', 'Other'),
    ]
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]
    ROLE_CHOICES = [
        ('therapist', 'Therapist'),
        ('centre', 'Centre'),
        ('partner', 'Partner'),
        ('public', 'Public'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='support_tickets',
    )
    requester_name = models.CharField(max_length=150)
    requester_email = models.EmailField()
    requester_role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='public')
    subject = models.CharField(max_length=255)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='general')
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    assigned_to = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_support_tickets',
    )
    admin_reply = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.status}] {self.subject} ({self.requester_email})"


class PlatformPayment(models.Model):
    PAYMENT_TYPE_CHOICES = [
        ('centre_subscription', 'Centre Subscription'),
        ('featured_job', 'Featured Job Boost'),
        ('recruitment_service', 'Recruitment Service'),
        ('partner_subscription', 'Partner Subscription'),
    ]

    STATUS_CHOICES = [
        ('created', 'Created'),
        ('captured', 'Captured'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        'auth.User',
        on_delete=models.CASCADE,
        related_name='platform_payments',
    )
    centre = models.ForeignKey(
        CentreProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='platform_payments',
    )
    partner = models.ForeignKey(
        PartnerProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='platform_payments',
    )
    vacancy = models.ForeignKey(
        Vacancy,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='platform_payments',
    )
    recruitment_request = models.ForeignKey(
        RecruitmentRequest,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='platform_payments',
    )
    payment_type = models.CharField(max_length=30, choices=PAYMENT_TYPE_CHOICES)
    description = models.CharField(max_length=255, blank=True, default='')
    order_id = models.CharField(max_length=255, unique=True)
    payment_id = models.CharField(max_length=255, blank=True, null=True)
    signature = models.CharField(max_length=255, blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    gst_rate = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal('18.00'))
    gst_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='created')
    paid_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.payment_type} | {self.order_id} ({self.status})"


class Invoice(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        'auth.User',
        on_delete=models.CASCADE,
        related_name='invoices',
    )
    platform_payment = models.OneToOneField(
        PlatformPayment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invoice',
    )
    centre_payment = models.OneToOneField(
        CentrePayment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invoice_record',
    )
    razorpay_payment = models.OneToOneField(
        RazorpayPayment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invoice',
    )
    invoice_number = models.CharField(max_length=50, unique=True)
    receipt_number = models.CharField(max_length=50, unique=True)
    customer_name = models.CharField(max_length=255)
    customer_email = models.EmailField()
    billing_address = models.TextField(blank=True, default='')
    customer_gstin = models.CharField(max_length=20, blank=True, default='')
    description = models.CharField(max_length=255)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    gst_rate = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal('18.00'))
    gst_amount = models.DecimalField(max_digits=10, decimal_places=2)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    issued_at = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-issued_at']

    def __str__(self):
        return f"{self.invoice_number} ({self.customer_email})"


class ExpenseRecord(models.Model):
    CATEGORY_CHOICES = [
        ('payout', 'Partner Payout'),
        ('refund', 'Customer Refund'),
        ('operations', 'Operations'),
        ('marketing', 'Marketing'),
        ('software', 'Software & Infra'),
        ('other', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='operations')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    expense_date = models.DateField()
    reference = models.CharField(max_length=100, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    recorded_by = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='recorded_expenses',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-expense_date', '-created_at']

    def __str__(self):
        return f"{self.title} - ₹{self.amount} ({self.category})"












