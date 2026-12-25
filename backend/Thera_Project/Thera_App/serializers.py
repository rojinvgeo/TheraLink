from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Inquiry, Vacancy, PartnerProfile, PartnerSubscription, RazorpayPayment, Candidate, CandidateRequest, Testimonial, PartnerCentre, FAQ, BlogArticle, TherapistProfile, TherapistCertificate, SavedJob, JobApplication, JobAlertPreference, CentreProfile, CentreShortlist, Interview, CentreSubscription, CentrePayment, RecruitmentRequest, TherapistReferral, ReferralCommission, PayoutRequest, PartnerSupportTicket, InternalRecruiterProfile, AdminActivityLog, CommunicationLog, FollowUpReminder, Announcement, SupportTicket, PlatformPayment, Invoice, ExpenseRecord

class VacancySerializer(serializers.ModelSerializer):
    centre_name = serializers.SerializerMethodField()

    class Meta:
        model = Vacancy
        fields = '__all__'

    def get_centre_name(self, obj):
        return obj.centre.centre_name if obj.centre else ''


def _resolve_partner_by_referral_code(code):
    """Return matching PartnerProfile for a referral code, or None."""
    cleaned = (code or '').strip().upper()
    if not cleaned:
        return None
    return PartnerProfile.objects.filter(referral_code__iexact=cleaned).first()


class InquirySerializer(serializers.ModelSerializer):
    referral_code = serializers.CharField(max_length=20, required=False, allow_blank=True, write_only=True)

    class Meta:
        model = Inquiry
        fields = [
            'id', 'inquiry_type', 'status', 'name', 'email', 'phone',
            'organization_name', 'role_or_profession', 'location',
            'preferred_contact_method', 'therapist_type_needed', 'message',
            'consent', 'vacancy', 'vacancy_context', 'referral_code',
            'referral_code_used', 'created_at'
        ]
        read_only_fields = ['id', 'status', 'vacancy', 'referral_code_used', 'created_at']

    def validate(self, attrs):
        email = attrs.get('email')
        phone = attrs.get('phone')
        if not email and not phone:
            raise serializers.ValidationError(
                {"contact": "At least one contact method (Email or Phone) is required."}
            )
        return attrs

    def create(self, validated_data):
        referral_code = validated_data.pop('referral_code', '')
        partner = _resolve_partner_by_referral_code(referral_code)
        if partner:
            validated_data['referred_by'] = partner
            validated_data['referral_code_used'] = partner.referral_code

        # Automatically try to link to Vacancy if vacancy_context is provided
        vacancy_context = validated_data.get('vacancy_context')
        if vacancy_context:
            try:
                # Try finding active vacancy by slug first
                vacancy = Vacancy.objects.filter(slug=vacancy_context, status='active').first()
                if not vacancy:
                    # Fallback to UUID lookup if slug is a UUID string
                    import uuid
                    try:
                        uuid.UUID(vacancy_context)
                        vacancy = Vacancy.objects.filter(id=vacancy_context, status='active').first()
                    except ValueError:
                        pass
                if vacancy:
                    validated_data['vacancy'] = vacancy
            except Exception:
                pass
        return super().create(validated_data)


class InquiryAdminSerializer(serializers.ModelSerializer):
    vacancy_detail = VacancySerializer(source='vacancy', read_only=True)

    class Meta:
        model = Inquiry
        fields = '__all__'


class PartnerRegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    phone_number = serializers.CharField(max_length=50)
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)
    company_name = serializers.CharField(max_length=255)
    website = serializers.CharField(max_length=255, required=False, allow_blank=True, allow_null=True)
    country = serializers.CharField(max_length=100, default='India')

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email address already exists.")
        return value

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        name = validated_data['name']
        email = validated_data['email']
        password = validated_data['password']
        phone_number = validated_data['phone_number']
        company_name = validated_data['company_name']
        website = validated_data.get('website', '') or ''
        country = validated_data.get('country', 'India')

        # Split name into first and last name
        name_parts = name.strip().split(' ', 1)
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ''

        # Create standard Django user using email as username
        username = email.lower()
        user = User.objects.create_user(
            username=username,
            email=email.lower(),
            password=password,
            first_name=first_name,
            last_name=last_name
        )

        # Create associated partner profile details
        PartnerProfile.objects.create(
            user=user,
            phone_number=phone_number,
            company_name=company_name,
            website=website,
            country=country
        )

        return user


class PartnerAdminSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    partner_profile_id = serializers.IntegerField(source='partner_profile.id', read_only=True)
    phone_number = serializers.CharField(source='partner_profile.phone_number')
    company_name = serializers.CharField(source='partner_profile.company_name')
    website = serializers.CharField(source='partner_profile.website', allow_null=True, required=False)
    country = serializers.CharField(source='partner_profile.country')
    referral_code = serializers.CharField(source='partner_profile.referral_code', read_only=True)
    verification_status = serializers.CharField(source='partner_profile.verification_status', read_only=True)
    verification_notes = serializers.CharField(source='partner_profile.verification_notes', read_only=True)
    is_verified = serializers.BooleanField(source='partner_profile.is_verified', read_only=True)
    verified_at = serializers.DateTimeField(source='partner_profile.verified_at', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'partner_profile_id', 'name', 'email', 'date_joined',
            'phone_number', 'company_name', 'website', 'country',
            'referral_code', 'verification_status', 'verification_notes',
            'is_verified', 'verified_at',
        ]

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.username


class PartnerAdminVerifySerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerProfile
        fields = [
            'id', 'verification_status', 'verification_notes', 'is_verified', 'verified_at',
        ]
        read_only_fields = ['id', 'is_verified', 'verified_at']

    def update(self, instance, validated_data):
        from django.utils import timezone
        for field in ('centre_name', 'contact_person', 'phone_number', 'location', 'specialties'):
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        if 'verification_status' in validated_data:
            new_status = validated_data['verification_status']
            instance.verification_status = new_status
            if new_status == 'verified':
                instance.is_verified = True
                if not instance.verified_at:
                    instance.verified_at = timezone.now()
            else:
                instance.is_verified = False
                instance.verified_at = None
        if 'verification_notes' in validated_data:
            instance.verification_notes = validated_data['verification_notes'] or ''
        instance.save()
        return instance


class PaymentVerifySerializer(serializers.Serializer):
    razorpay_order_id = serializers.CharField(max_length=255)
    razorpay_payment_id = serializers.CharField(max_length=255)
    razorpay_signature = serializers.CharField(max_length=255)


class PaymentRetrySerializer(serializers.Serializer):
    email = serializers.EmailField()


class CandidateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Candidate
        fields = '__all__'


class CandidateRequestSerializer(serializers.ModelSerializer):
    candidate_details = CandidateSerializer(source='candidate', read_only=True)
    partner_company = serializers.CharField(source='partner.company_name', read_only=True)
    partner_email = serializers.EmailField(source='partner.user.email', read_only=True)

    class Meta:
        model = CandidateRequest
        fields = [
            'id', 'partner', 'partner_company', 'partner_email',
            'candidate', 'candidate_details', 'status', 'request_notes',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'partner', 'partner_company', 'partner_email', 'candidate_details', 'created_at', 'updated_at']


class PartnerProfileUpdateSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source='user.first_name', max_length=150)
    last_name = serializers.CharField(source='user.last_name', max_length=150)
    email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = PartnerProfile
        fields = ['first_name', 'last_name', 'email', 'phone_number', 'company_name', 'website', 'country']
        
    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if user_data:
            user = instance.user
            user.first_name = user_data.get('first_name', user.first_name)
            user.last_name = user_data.get('last_name', user.last_name)
            user.save()
            
        instance.phone_number = validated_data.get('phone_number', instance.phone_number)
        instance.company_name = validated_data.get('company_name', instance.company_name)
        instance.website = validated_data.get('website', instance.website)
        instance.country = validated_data.get('country', instance.country)
        instance.save()
        return instance


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = ['id', 'name', 'role', 'quote', 'is_approved', 'display_order', 'created_at']


class PartnerCentreSerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerCentre
        fields = ['id', 'name', 'location', 'logo_url', 'description', 'display_order', 'created_at']


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = ['id', 'category', 'question', 'answer', 'display_order', 'is_published']


class BlogArticleSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(max_length=255, required=False, allow_blank=True)

    class Meta:
        model = BlogArticle
        fields = ['id', 'title', 'slug', 'category', 'summary', 'content', 'is_published', 'published_at', 'created_at']


class TherapistRegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    phone_number = serializers.CharField(max_length=50)
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)
    otp_channel = serializers.ChoiceField(choices=['email', 'phone'], default='email', required=False)
    referral_code = serializers.CharField(max_length=20, required=False, allow_blank=True, write_only=True)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value.strip()).exists():
            raise serializers.ValidationError("A user with this email address already exists.")
        return value.strip().lower()

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        name = validated_data['name'].strip()
        email = validated_data['email']
        password = validated_data['password']
        phone_number = validated_data['phone_number'].strip()

        name_parts = name.split(' ', 1)
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ''

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
        )
        partner = _resolve_partner_by_referral_code(validated_data.get('referral_code', ''))
        TherapistProfile.objects.create(
            user=user,
            phone_number=phone_number,
            is_verified=False,
            verification_status='unverified',
            referred_by=partner,
            referral_code_used=partner.referral_code if partner else None,
        )
        return user


class TherapistVerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(min_length=4, max_length=6)


class TherapistResendOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    channel = serializers.ChoiceField(choices=['email', 'phone'], default='email', required=False)


class TherapistLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class TherapistCertificateSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()
    file_name = serializers.SerializerMethodField()

    class Meta:
        model = TherapistCertificate
        fields = ['id', 'title', 'file_url', 'file_name', 'uploaded_at']

    def get_file_url(self, obj):
        if not obj.file:
            return None
        request = self.context.get('request')
        url = obj.file.url
        return request.build_absolute_uri(url) if request else url

    def get_file_name(self, obj):
        import os
        return os.path.basename(obj.file.name) if obj.file else None


def calculate_therapist_completion(profile):
    user = profile.user
    checks = [
        ('Name & Phone', bool((user.first_name or '').strip()) and bool((profile.phone_number or '').strip())),
        ('Current Location', bool((profile.location or '').strip())),
        ('Qualifications', bool((profile.qualifications or '').strip())),
        ('Specialisations', bool((profile.specialisations or '').strip())),
        ('Clinical Experience', (profile.experience_years or 0) > 0 or bool((profile.experience_details or '').strip())),
        ('License / Registration Number', bool((profile.license_number or '').strip())),
        ('Expected Salary', bool((profile.expected_salary or '').strip())),
        ('Preferred Location & Job Type', bool((profile.preferred_location or '').strip()) and bool((profile.preferred_job_type or '').strip())),
        ('Notice Period', bool((profile.notice_period or '').strip())),
        ('Profile Photo', bool(profile.photo)),
        ('Resume', bool(profile.resume)),
        ('Qualification Certificate', profile.certificates.exists()),
    ]
    completed = sum(1 for _, ok in checks if ok)
    missing = [label for label, ok in checks if not ok]
    percentage = round((completed * 100) / len(checks))
    return percentage, missing


class TherapistProfileDetailSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source='user.first_name', max_length=150, required=False, allow_blank=True)
    last_name = serializers.CharField(source='user.last_name', max_length=150, required=False, allow_blank=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    photo_url = serializers.SerializerMethodField()
    photo_name = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()
    resume_name = serializers.SerializerMethodField()
    certificates = TherapistCertificateSerializer(many=True, read_only=True)
    completion_percentage = serializers.SerializerMethodField()
    missing_fields = serializers.SerializerMethodField()

    class Meta:
        model = TherapistProfile
        fields = [
            'first_name', 'last_name', 'email', 'phone_number',
            'location', 'bio', 'qualifications', 'specialisations',
            'experience_years', 'experience_details', 'license_number',
            'current_employment', 'expected_salary', 'preferred_location',
            'preferred_job_type', 'notice_period',
            'photo_url', 'photo_name', 'resume_url', 'resume_name',
            'certificates', 'completion_percentage', 'missing_fields',
            'verification_status', 'verification_notes',
            'is_verified', 'verified_at',
        ]
        read_only_fields = [
            'email', 'completion_percentage', 'missing_fields',
            'verification_status', 'verification_notes',
            'is_verified', 'verified_at',
        ]

    def get_completion_percentage(self, obj):
        pct, _ = calculate_therapist_completion(obj)
        return pct

    def get_missing_fields(self, obj):
        _, missing = calculate_therapist_completion(obj)
        return missing

    def _build_file_url(self, field):
        if not field:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(field.url) if request else field.url

    def _file_name(self, field):
        import os
        return os.path.basename(field.name) if field else None

    def get_photo_url(self, obj):
        return self._build_file_url(obj.photo)

    def get_photo_name(self, obj):
        return self._file_name(obj.photo)

    def get_resume_url(self, obj):
        return self._build_file_url(obj.resume)

    def get_resume_name(self, obj):
        return self._file_name(obj.resume)

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if user_data:
            user = instance.user
            if 'first_name' in user_data:
                user.first_name = user_data['first_name'].strip()
            if 'last_name' in user_data:
                user.last_name = user_data['last_name'].strip()
            user.save(update_fields=['first_name', 'last_name'])

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


class TherapistAdminSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    email = serializers.EmailField(source='user.email', read_only=True)
    completion_percentage = serializers.SerializerMethodField()
    certificates_count = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()
    photo_url = serializers.SerializerMethodField()
    certificates = serializers.SerializerMethodField()

    class Meta:
        model = TherapistProfile
        fields = [
            'id', 'name', 'email', 'phone_number', 'location', 'qualifications',
            'specialisations', 'experience_years', 'license_number', 'completion_percentage',
            'certificates_count', 'resume_url', 'photo_url', 'certificates',
            'verification_status', 'verification_notes',
            'is_verified', 'verified_at', 'created_at',
        ]
        read_only_fields = [
            'id', 'name', 'email', 'phone_number', 'location', 'qualifications',
            'specialisations', 'experience_years', 'license_number', 'completion_percentage',
            'certificates_count', 'resume_url', 'photo_url', 'certificates',
            'is_verified', 'verified_at', 'created_at',
        ]

    def get_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip() or obj.user.email

    def get_completion_percentage(self, obj):
        pct, _ = calculate_therapist_completion(obj)
        return pct

    def get_certificates_count(self, obj):
        return obj.certificates.count()

    def _abs_url(self, file_field):
        if not file_field:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(file_field.url) if request else file_field.url

    def get_resume_url(self, obj):
        return self._abs_url(obj.resume)

    def get_photo_url(self, obj):
        return self._abs_url(obj.photo)

    def get_certificates(self, obj):
        return [
            {
                'id': str(cert.id),
                'title': cert.title,
                'file_url': self._abs_url(cert.file),
                'uploaded_at': cert.uploaded_at.isoformat() if cert.uploaded_at else None,
            }
            for cert in obj.certificates.all()
        ]

    def update(self, instance, validated_data):
        from django.utils import timezone
        for field in ('centre_name', 'contact_person', 'phone_number', 'location', 'specialties'):
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        if 'verification_status' in validated_data:
            new_status = validated_data['verification_status']
            instance.verification_status = new_status
            if new_status == 'verified':
                instance.is_verified = True
                if not instance.verified_at:
                    instance.verified_at = timezone.now()
            else:
                instance.is_verified = False
                instance.verified_at = None
        if 'verification_notes' in validated_data:
            instance.verification_notes = validated_data['verification_notes'] or ''
        instance.save()
        return instance


class SavedJobSerializer(serializers.ModelSerializer):
    vacancy_detail = VacancySerializer(source='vacancy', read_only=True)

    class Meta:
        model = SavedJob
        fields = ['id', 'vacancy', 'vacancy_detail', 'created_at']
        read_only_fields = ['id', 'vacancy_detail', 'created_at']


class InterviewSerializer(serializers.ModelSerializer):
    mode_label = serializers.SerializerMethodField()
    outcome_label = serializers.SerializerMethodField()
    therapist_name = serializers.SerializerMethodField()
    vacancy_title = serializers.CharField(source='vacancy.title', read_only=True)

    class Meta:
        model = Interview
        fields = [
            'id',
            'application',
            'vacancy',
            'vacancy_title',
            'therapist',
            'therapist_name',
            'scheduled_at',
            'mode',
            'mode_label',
            'location_or_link',
            'instructions',
            'feedback',
            'rating',
            'outcome',
            'outcome_label',
            'feedback_submitted_at',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'feedback_submitted_at']

    def get_mode_label(self, obj):
        return obj.get_mode_display()

    def get_outcome_label(self, obj):
        return obj.get_outcome_display()

    def get_therapist_name(self, obj):
        return obj.therapist.user.get_full_name().strip() or obj.therapist.user.email


class CentreVacancyApplicationSerializer(serializers.ModelSerializer):
    vacancy_title = serializers.CharField(source='vacancy.title', read_only=True)
    therapist_name = serializers.SerializerMethodField()
    therapist_specialisations = serializers.CharField(source='therapist.specialisations', read_only=True)
    therapist_location = serializers.CharField(source='therapist.location', read_only=True)
    therapist_experience_years = serializers.IntegerField(source='therapist.experience_years', read_only=True)
    therapist_qualifications = serializers.CharField(source='therapist.qualifications', read_only=True)
    status_label = serializers.SerializerMethodField()
    interview_mode_label = serializers.SerializerMethodField()
    offer_status_label = serializers.SerializerMethodField()
    joining_status_label = serializers.SerializerMethodField()
    interviews = InterviewSerializer(many=True, read_only=True)

    class Meta:
        model = JobApplication
        fields = [
            'id',
            'vacancy',
            'vacancy_title',
            'therapist',
            'therapist_name',
            'therapist_specialisations',
            'therapist_location',
            'therapist_experience_years',
            'therapist_qualifications',
            'cover_note',
            'status',
            'status_label',
            'interview_scheduled_at',
            'interview_mode',
            'interview_mode_label',
            'interview_location',
            'interview_instructions',
            'interviews',
            'offer_status',
            'offer_status_label',
            'offer_role',
            'offer_compensation',
            'offer_notes',
            'offer_issued_at',
            'offer_responded_at',
            'joining_status',
            'joining_status_label',
            'joining_date',
            'created_at',
            'updated_at',
        ]

    def get_therapist_name(self, obj):
        return obj.therapist.user.get_full_name().strip() or 'Verified Therapist'

    def get_status_label(self, obj):
        return obj.get_status_display()

    def get_interview_mode_label(self, obj):
        return obj.get_interview_mode_display() if obj.interview_mode else None

    def get_offer_status_label(self, obj):
        return obj.get_offer_status_display()

    def get_joining_status_label(self, obj):
        return obj.get_joining_status_display()


class CentreScheduleInterviewSerializer(serializers.Serializer):
    scheduled_at = serializers.DateTimeField()
    mode = serializers.ChoiceField(choices=JobApplication.INTERVIEW_MODE_CHOICES)
    location_or_link = serializers.CharField(max_length=500, required=False, allow_blank=True, default='')
    instructions = serializers.CharField(required=False, allow_blank=True, default='')


class CentreInterviewFeedbackSerializer(serializers.Serializer):
    feedback = serializers.CharField(allow_blank=False)
    rating = serializers.IntegerField(min_value=1, max_value=5, required=False, allow_null=True)
    outcome = serializers.ChoiceField(
        choices=[choice for choice in Interview.OUTCOME_CHOICES if choice[0] != 'pending']
    )


class CentreSelectCandidateSerializer(serializers.Serializer):
    selected = serializers.BooleanField(required=False, default=True)
    issue_offer = serializers.BooleanField(required=False, default=False)
    offer_role = serializers.CharField(max_length=255, required=False, allow_blank=True, default='')
    offer_compensation = serializers.CharField(max_length=150, required=False, allow_blank=True, default='')
    joining_date = serializers.DateField(required=False, allow_null=True)
    offer_notes = serializers.CharField(required=False, allow_blank=True, default='')


class CentreOfferCreateSerializer(serializers.Serializer):
    offer_role = serializers.CharField(max_length=255, required=False, allow_blank=True, default='')
    offer_compensation = serializers.CharField(max_length=150, allow_blank=False)
    joining_date = serializers.DateField(required=False, allow_null=True)
    offer_notes = serializers.CharField(required=False, allow_blank=True, default='')


class CentreOfferStatusUpdateSerializer(serializers.Serializer):
    offer_status = serializers.ChoiceField(
        choices=[('accepted', 'Accepted'), ('declined', 'Declined')],
        required=False,
    )
    joining_status = serializers.ChoiceField(
        choices=[('confirmed', 'Confirmed'), ('joined', 'Joined'), ('did_not_join', 'Did Not Join')],
        required=False,
    )
    joining_date = serializers.DateField(required=False, allow_null=True)
    offer_notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        if not attrs.get('offer_status') and not attrs.get('joining_status') and 'joining_date' not in attrs and 'offer_notes' not in attrs:
            raise serializers.ValidationError('Provide offer_status, joining_status, joining_date, or offer_notes.')
        return attrs


class JobApplicationSerializer(serializers.ModelSerializer):
    vacancy_detail = VacancySerializer(source='vacancy', read_only=True)
    resume_url = serializers.SerializerMethodField()
    resume_name = serializers.SerializerMethodField()
    applicant_name = serializers.SerializerMethodField()
    applicant_email = serializers.EmailField(source='therapist.user.email', read_only=True)
    applicant_phone = serializers.CharField(source='therapist.phone_number', read_only=True)
    status_label = serializers.SerializerMethodField()
    interview_mode_label = serializers.SerializerMethodField()
    offer_status_label = serializers.SerializerMethodField()
    joining_status_label = serializers.SerializerMethodField()
    interviews = InterviewSerializer(many=True, read_only=True)

    class Meta:
        model = JobApplication
        fields = [
            'id', 'vacancy', 'vacancy_detail', 'cover_note',
            'resume_snapshot', 'resume_url', 'resume_name',
            'applicant_name', 'applicant_email', 'applicant_phone',
            'status', 'status_label',
            'interview_scheduled_at', 'interview_mode', 'interview_mode_label',
            'interview_location', 'interview_instructions',
            'interviews',
            'offer_status', 'offer_status_label',
            'offer_role', 'offer_compensation', 'offer_notes',
            'offer_issued_at', 'offer_responded_at',
            'joining_status', 'joining_status_label', 'joining_date',
            'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'vacancy_detail', 'resume_snapshot', 'resume_url', 'resume_name',
            'applicant_name', 'applicant_email', 'applicant_phone',
            'status', 'status_label',
            'interview_scheduled_at', 'interview_mode', 'interview_mode_label',
            'interview_location', 'interview_instructions',
            'offer_status', 'offer_status_label',
            'offer_role', 'offer_compensation', 'offer_notes',
            'offer_issued_at', 'offer_responded_at',
            'joining_status', 'joining_status_label', 'joining_date',
            'created_at', 'updated_at',
        ]

    def get_status_label(self, obj):
        return obj.get_status_display()

    def get_interview_mode_label(self, obj):
        return obj.get_interview_mode_display() if obj.interview_mode else None

    def get_offer_status_label(self, obj):
        return obj.get_offer_status_display()

    def get_joining_status_label(self, obj):
        return obj.get_joining_status_display()

    def get_applicant_name(self, obj):
        return f"{obj.therapist.user.first_name} {obj.therapist.user.last_name}".strip() or obj.therapist.user.email

    def get_resume_url(self, obj):
        if not obj.therapist.resume:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(obj.therapist.resume.url) if request else obj.therapist.resume.url

    def get_resume_name(self, obj):
        import os
        if obj.resume_snapshot:
            return os.path.basename(obj.resume_snapshot)
        if obj.therapist.resume:
            return os.path.basename(obj.therapist.resume.name)
        return None


PARTNER_EDITABLE_APPLICATION_FIELDS = {
    'status',
    'interview_scheduled_at',
    'interview_mode',
    'interview_location',
    'interview_instructions',
    'offer_status',
    'joining_status',
    'joining_date',
}


class PartnerJobApplicationUpdateSerializer(JobApplicationSerializer):
    class Meta(JobApplicationSerializer.Meta):
        read_only_fields = [
            field
            for field in JobApplicationSerializer.Meta.fields
            if field not in PARTNER_EDITABLE_APPLICATION_FIELDS
        ]


def _normalize_string_list(value, field_name):
    if value is None:
        return []
    if not isinstance(value, list):
        raise serializers.ValidationError(f"{field_name} must be a list of strings.")
    cleaned = []
    seen = set()
    for item in value:
        if not isinstance(item, str):
            raise serializers.ValidationError(f"Each entry in {field_name} must be a string.")
        text = item.strip()
        if text and text.lower() not in seen:
            seen.add(text.lower())
            cleaned.append(text)
    return cleaned


class JobAlertPreferenceSerializer(serializers.ModelSerializer):
    matching_vacancies = serializers.SerializerMethodField()

    class Meta:
        model = JobAlertPreference
        fields = [
            'is_enabled',
            'preferred_roles',
            'preferred_locations',
            'preferred_job_types',
            'email_alerts',
            'whatsapp_alerts',
            'matching_vacancies',
            'updated_at',
        ]
        read_only_fields = ['matching_vacancies', 'updated_at']

    def validate_preferred_roles(self, value):
        return _normalize_string_list(value, 'preferred_roles')

    def validate_preferred_locations(self, value):
        return _normalize_string_list(value, 'preferred_locations')

    def validate_preferred_job_types(self, value):
        cleaned = _normalize_string_list(value, 'preferred_job_types')
        valid_types = {choice[0] for choice in Vacancy.EMPLOYMENT_TYPES}
        invalid = [item for item in cleaned if item not in valid_types]
        if invalid:
            raise serializers.ValidationError(f"Invalid job types: {', '.join(invalid)}")
        return cleaned

    def get_matching_vacancies(self, obj):
        if not obj.is_enabled:
            return []
        active_vacancies = Vacancy.objects.filter(status='active').order_by('display_order', '-posted_at', '-created_at')
        matched = [v for v in active_vacancies if obj.matches_vacancy(v)][:10]
        return VacancySerializer(matched, many=True).data


class TherapistPasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True, required=False)

    def validate_current_password(self, value):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if not user or not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate(self, data):
        confirm = data.get('confirm_password')
        if confirm is not None and data['new_password'] != confirm:
            raise serializers.ValidationError({"confirm_password": "New passwords do not match."})
        return data


class CentreRegisterSerializer(serializers.Serializer):
    centre_name = serializers.CharField(max_length=255)
    contact_person = serializers.CharField(max_length=255, required=False, allow_blank=True, default='')
    email = serializers.EmailField()
    phone_number = serializers.CharField(max_length=50)
    location = serializers.CharField(max_length=255)
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value.strip()).exists():
            raise serializers.ValidationError("A user with this email address already exists.")
        return value.strip().lower()

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        email = validated_data['email']
        contact_person = validated_data.get('contact_person', '').strip()
        name_parts = contact_person.split(' ', 1) if contact_person else ['', '']
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ''

        user = User.objects.create_user(
            username=email,
            email=email,
            password=validated_data['password'],
            first_name=first_name,
            last_name=last_name,
        )
        CentreProfile.objects.create(
            user=user,
            centre_name=validated_data['centre_name'].strip(),
            contact_person=contact_person,
            phone_number=validated_data['phone_number'].strip(),
            location=validated_data['location'].strip(),
            verification_status='pending',
            is_verified=False,
        )
        return user


class CentreLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class CentreProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='user.email', read_only=True)
    logo = serializers.FileField(required=False, allow_null=True, write_only=True)
    logo_url = serializers.SerializerMethodField()
    logo_name = serializers.SerializerMethodField()

    class Meta:
        model = CentreProfile
        fields = [
            'id',
            'email',
            'centre_name',
            'contact_person',
            'phone_number',
            'location',
            'address',
            'website',
            'description',
            'specialties',
            'logo',
            'logo_url',
            'logo_name',
            'verification_status',
            'verification_notes',
            'is_verified',
            'verified_at',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'email',
            'logo_url',
            'logo_name',
            'verification_status',
            'verification_notes',
            'is_verified',
            'verified_at',
            'created_at',
            'updated_at',
        ]

    def validate_logo(self, value):
        if value is None:
            return value
        import os
        ext = os.path.splitext(value.name)[1].lower()
        if ext not in {'.png', '.jpg', '.jpeg', '.webp'}:
            raise serializers.ValidationError("Unsupported logo format. Please upload PNG, JPG, or WEBP.")
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Logo file size exceeds the 5 MB maximum limit.")
        return value

    def get_logo_url(self, obj):
        if not obj.logo:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(obj.logo.url) if request else obj.logo.url

    def get_logo_name(self, obj):
        import os
        return os.path.basename(obj.logo.name) if obj.logo else None


class CentreAdminSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='user.email', read_only=True)
    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = CentreProfile
        fields = [
            'id',
            'centre_name',
            'contact_person',
            'email',
            'phone_number',
            'location',
            'specialties',
            'logo_url',
            'verification_status',
            'verification_notes',
            'is_verified',
            'verified_at',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'email',
            'logo_url',
            'is_verified',
            'verified_at',
            'created_at',
        ]

    def get_logo_url(self, obj):
        if not obj.logo:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(obj.logo.url) if request else obj.logo.url

    def update(self, instance, validated_data):
        from django.utils import timezone
        for field in ('centre_name', 'contact_person', 'phone_number', 'location', 'specialties'):
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        if 'verification_status' in validated_data:
            new_status = validated_data['verification_status']
            instance.verification_status = new_status
            if new_status == 'verified':
                instance.is_verified = True
                if not instance.verified_at:
                    instance.verified_at = timezone.now()
            else:
                instance.is_verified = False
                instance.verified_at = None
        if 'verification_notes' in validated_data:
            instance.verification_notes = validated_data['verification_notes'] or ''
        instance.save()
        return instance


class CentreVacancySerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True, max_length=255)
    centre_name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Vacancy
        fields = [
            'id',
            'centre_name',
            'title',
            'slug',
            'status',
            'location',
            'employment_type',
            'specialisation',
            'salary_range',
            'experience_required',
            'summary',
            'description',
            'requirements',
            'posted_at',
            'closes_at',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'centre_name', 'created_at', 'updated_at']

    def get_centre_name(self, obj):
        return obj.centre.centre_name if obj.centre else None

    def _build_unique_slug(self, base_text, instance=None):
        from django.utils.text import slugify
        base_slug = slugify(base_text) or 'vacancy'
        candidate = base_slug[:240]
        qs = Vacancy.objects.all()
        if instance is not None:
            qs = qs.exclude(pk=instance.pk)
        counter = 1
        while qs.filter(slug=candidate).exists():
            suffix = f"-{counter}"
            candidate = f"{base_slug[:255 - len(suffix)]}{suffix}"
            counter += 1
        return candidate

    def validate(self, attrs):
        raw_slug = attrs.get('slug')
        if self.instance is None:
            if not raw_slug or not raw_slug.strip():
                attrs['slug'] = self._build_unique_slug(attrs.get('title', 'vacancy'))
            elif Vacancy.objects.filter(slug=raw_slug.strip()).exists():
                raise serializers.ValidationError({'slug': ['A vacancy with this slug already exists.']})
        elif 'slug' in attrs:
            cleaned = (raw_slug or '').strip()
            if not cleaned:
                attrs['slug'] = self._build_unique_slug(attrs.get('title', self.instance.title), instance=self.instance)
            elif Vacancy.objects.filter(slug=cleaned).exclude(pk=self.instance.pk).exists():
                raise serializers.ValidationError({'slug': ['A vacancy with this slug already exists.']})
        return attrs


class CentreTherapistSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    is_shortlisted = serializers.SerializerMethodField()
    has_resume = serializers.SerializerMethodField()
    resume_authorised = serializers.SerializerMethodField()

    class Meta:
        model = TherapistProfile
        fields = [
            'id',
            'full_name',
            'location',
            'preferred_location',
            'qualifications',
            'specialisations',
            'experience_years',
            'experience_details',
            'bio',
            'preferred_job_type',
            'notice_period',
            'expected_salary',
            'is_verified',
            'is_shortlisted',
            'has_resume',
            'resume_authorised',
        ]

    def get_full_name(self, obj):
        return obj.user.get_full_name().strip() or 'Verified Therapist'

    def get_is_shortlisted(self, obj):
        shortlisted_ids = self.context.get('shortlisted_ids')
        if shortlisted_ids is not None:
            return obj.id in shortlisted_ids
        centre = self.context.get('centre')
        if not centre:
            return False
        return CentreShortlist.objects.filter(centre=centre, therapist=obj).exists()

    def get_has_resume(self, obj):
        return bool(obj.resume)

    def get_resume_authorised(self, obj):
        if obj.share_resume_with_centres:
            return True
        applied_ids = self.context.get('applied_therapist_ids')
        if applied_ids is not None:
            return obj.id in applied_ids
        centre = self.context.get('centre')
        if not centre:
            return False
        return JobApplication.objects.filter(therapist=obj, vacancy__centre=centre).exists()


class CentreSubscriptionSerializer(serializers.ModelSerializer):
    days_remaining = serializers.SerializerMethodField()
    is_expired = serializers.SerializerMethodField()
    renewal_reminder = serializers.SerializerMethodField()

    class Meta:
        model = CentreSubscription
        fields = [
            'id',
            'plan_name',
            'amount',
            'is_active',
            'start_date',
            'expiry_date',
            'days_remaining',
            'is_expired',
            'renewal_reminder',
            'created_at',
            'updated_at',
        ]

    def get_days_remaining(self, obj):
        if not obj.expiry_date:
            return None
        from django.utils import timezone
        delta = obj.expiry_date - timezone.now()
        return max(delta.days, 0)

    def get_is_expired(self, obj):
        if not obj.expiry_date:
            return False
        from django.utils import timezone
        return obj.expiry_date <= timezone.now()

    def get_renewal_reminder(self, obj):
        if not obj.expiry_date:
            return False
        from django.utils import timezone
        days = (obj.expiry_date - timezone.now()).days
        return days <= 30


class CentrePaymentSerializer(serializers.ModelSerializer):
    status_label = serializers.SerializerMethodField()

    class Meta:
        model = CentrePayment
        fields = [
            'id',
            'invoice_number',
            'plan_name',
            'order_id',
            'payment_id',
            'amount',
            'gst_rate',
            'gst_amount',
            'total_amount',
            'status',
            'status_label',
            'paid_at',
            'created_at',
        ]

    def get_status_label(self, obj):
        return obj.get_status_display()


class CentreBillingRenewSerializer(serializers.Serializer):
    plan_code = serializers.ChoiceField(
        choices=[('annual', 'Annual Centre Hiring Plan'), ('quarterly', 'Quarterly Centre Hiring Plan')],
        default='annual',
    )


class CentrePaymentVerifySerializer(serializers.Serializer):
    razorpay_order_id = serializers.CharField(max_length=255)
    razorpay_payment_id = serializers.CharField(max_length=255)
    razorpay_signature = serializers.CharField(max_length=255, required=False, allow_blank=True, default='')


class RecruitmentRequestSerializer(serializers.ModelSerializer):
    centre_name = serializers.CharField(source='centre.centre_name', read_only=True)
    centre_email = serializers.EmailField(source='centre.user.email', read_only=True)
    urgency_label = serializers.SerializerMethodField()
    status_label = serializers.SerializerMethodField()

    class Meta:
        model = RecruitmentRequest
        fields = [
            'id',
            'centre',
            'centre_name',
            'centre_email',
            'role',
            'urgency',
            'urgency_label',
            'headcount',
            'notes',
            'status',
            'status_label',
            'is_paid',
            'admin_notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'centre', 'centre_name', 'centre_email', 'status', 'is_paid', 'admin_notes', 'created_at', 'updated_at']

    def get_urgency_label(self, obj):
        return obj.get_urgency_display()

    def get_status_label(self, obj):
        return obj.get_status_display()

    def validate_headcount(self, value):
        if value < 1:
            raise serializers.ValidationError('Headcount must be at least 1.')
        return value


class AdminRecruitmentRequestUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = RecruitmentRequest
        fields = ['status', 'admin_notes']


class AdminTherapistReferralUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = TherapistReferral
        fields = ['status', 'notes']


MIN_PAYOUT_THRESHOLD = 1000


def compute_partner_earnings_summary(partner):
    """Compute partner commission and payout totals from DB aggregates."""
    from decimal import Decimal
    from django.db.models import Sum

    commissions = partner.commissions.all()
    total_earned = commissions.aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
    pending_verification = commissions.filter(status='pending').aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
    eligible_total = commissions.filter(status__in=['eligible', 'paid']).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

    payouts = partner.payout_requests.all()
    paid_out = payouts.filter(status='paid').aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
    reserved = payouts.filter(status__in=['requested', 'approved']).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
    eligible_balance = max(Decimal('0.00'), eligible_total - paid_out - reserved)

    return {
        'total_earned': f"{total_earned:.2f}",
        'pending_verification': f"{pending_verification:.2f}",
        'eligible_balance': f"{eligible_balance:.2f}",
        'paid_out': f"{paid_out:.2f}",
        'reserved_in_payouts': f"{reserved:.2f}",
        'min_payout_threshold': f"{Decimal(str(MIN_PAYOUT_THRESHOLD)):.2f}",
    }


class ReferralCommissionSerializer(serializers.ModelSerializer):
    candidate_name = serializers.CharField(source='referral.candidate_name', read_only=True)
    vacancy_title = serializers.CharField(source='referral.vacancy.title', read_only=True, default='')
    status_label = serializers.SerializerMethodField()

    class Meta:
        model = ReferralCommission
        fields = [
            'id',
            'referral',
            'candidate_name',
            'vacancy_title',
            'amount',
            'status',
            'status_label',
            'notes',
            'created_at',
        ]

    def get_status_label(self, obj):
        return obj.get_status_display()


class PayoutRequestSerializer(serializers.ModelSerializer):
    method_label = serializers.SerializerMethodField()
    status_label = serializers.SerializerMethodField()

    class Meta:
        model = PayoutRequest
        fields = [
            'id',
            'partner',
            'amount',
            'payout_method',
            'method_label',
            'payout_details',
            'status',
            'status_label',
            'reference_number',
            'admin_notes',
            'created_at',
        ]
        read_only_fields = ['id', 'partner', 'status', 'reference_number', 'admin_notes', 'created_at']

    def get_method_label(self, obj):
        return obj.get_payout_method_display()

    def get_status_label(self, obj):
        return obj.get_status_display()

    def validate_payout_details(self, value):
        cleaned = (value or '').strip()
        if not cleaned:
            raise serializers.ValidationError('Bank account or UPI details are required.')
        return cleaned

    def validate_amount(self, value):
        from decimal import Decimal

        if value < Decimal(str(MIN_PAYOUT_THRESHOLD)):
            raise serializers.ValidationError(f'Minimum payout request amount is ₹{MIN_PAYOUT_THRESHOLD}.')
        return value

    def validate(self, attrs):
        from decimal import Decimal

        request = self.context.get('request')
        partner = request.user.partner_profile
        summary = compute_partner_earnings_summary(partner)
        eligible = Decimal(summary['eligible_balance'])
        if attrs['amount'] > eligible:
            raise serializers.ValidationError({
                'amount': f'Requested amount exceeds your eligible balance (₹{eligible}).'
            })
        return attrs

    def create(self, validated_data):
        partner = self.context['request'].user.partner_profile
        return PayoutRequest.objects.create(partner=partner, **validated_data)


class PartnerSupportTicketSerializer(serializers.ModelSerializer):
    category_label = serializers.SerializerMethodField()
    status_label = serializers.SerializerMethodField()

    class Meta:
        model = PartnerSupportTicket
        fields = [
            'id',
            'subject',
            'category',
            'category_label',
            'message',
            'status',
            'status_label',
            'admin_reply',
            'created_at',
        ]
        read_only_fields = ['id', 'status', 'admin_reply', 'created_at']

    def get_category_label(self, obj):
        return obj.get_category_display()

    def get_status_label(self, obj):
        return obj.get_status_display()





class TherapistReferralSerializer(serializers.ModelSerializer):
    vacancy_title = serializers.CharField(source='vacancy.title', read_only=True, default='')
    status_label = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()

    class Meta:
        model = TherapistReferral
        fields = [
            'id',
            'partner',
            'therapist',
            'vacancy',
            'vacancy_title',
            'candidate_name',
            'candidate_email',
            'candidate_phone',
            'specialisation',
            'experience_years',
            'resume',
            'resume_url',
            'notes',
            'consent_confirmed',
            'consent_proof',
            'consent_timestamp',
            'status',
            'status_label',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'partner', 'therapist', 'consent_timestamp', 'status', 'created_at', 'updated_at']

    def get_status_label(self, obj):
        return obj.get_status_display()

    def get_resume_url(self, obj):
        if obj.resume:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.resume.url) if request else obj.resume.url
        return None

    def validate(self, attrs):
        if not attrs.get('consent_confirmed'):
            raise serializers.ValidationError({
                'consent_confirmed': 'Explicit candidate consent is required before submitting a referral.'
            })

        request = self.context.get('request')
        partner = getattr(getattr(request, 'user', None), 'partner_profile', None)
        email = (attrs.get('candidate_email') or '').strip().lower()
        vacancy = attrs.get('vacancy')

        if partner and email:
            dup_qs = TherapistReferral.objects.filter(partner=partner, candidate_email__iexact=email)
            if vacancy:
                if dup_qs.filter(vacancy=vacancy).exists():
                    raise serializers.ValidationError({
                        'candidate_email': 'This candidate has already been referred for this vacancy.'
                    })
            elif dup_qs.exclude(status='closed').exists():
                raise serializers.ValidationError({
                    'candidate_email': 'An active referral for this candidate email already exists.'
                })

        attrs['candidate_email'] = email
        return attrs

    def create(self, validated_data):
        from django.utils import timezone

        request = self.context.get('request')
        partner = request.user.partner_profile
        therapist = TherapistProfile.objects.filter(
            user__email__iexact=validated_data['candidate_email']
        ).first()
        return TherapistReferral.objects.create(
            partner=partner,
            therapist=therapist,
            consent_timestamp=timezone.now(),
            **validated_data,
        )


class InternalRecruiterSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    name = serializers.CharField(write_only=True, required=False)
    full_name = serializers.SerializerMethodField(read_only=True)
    email = serializers.EmailField(source='user.email')
    is_active = serializers.BooleanField(source='user.is_active', required=False)
    password = serializers.CharField(write_only=True, required=False, min_length=6)
    invited_by_email = serializers.EmailField(source='invited_by.email', read_only=True, default='')

    class Meta:
        model = InternalRecruiterProfile
        fields = [
            'id', 'user_id', 'name', 'full_name', 'email',
            'phone_number', 'department', 'is_active', 'password',
            'can_manage_cms', 'can_manage_support', 'can_manage_crm',
            'can_manage_vacancies', 'can_verify_users', 'can_view_logs',
            'invited_by_email', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'user_id', 'full_name', 'invited_by_email', 'created_at', 'updated_at']

    def get_full_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip() or obj.user.email

    def validate_email(self, value):
        email = value.strip().lower()
        qs = User.objects.filter(email__iexact=email)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.user_id)
        if qs.exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return email

    def create(self, validated_data):
        from django.utils.crypto import get_random_string
        user_data = validated_data.pop('user', {})
        email = user_data.get('email', '').strip().lower()
        full_name = validated_data.pop('name', '').strip()
        password = validated_data.pop('password', None) or get_random_string(16)
        parts = full_name.split(None, 1)
        first_name = parts[0] if parts else ''
        last_name = parts[1] if len(parts) > 1 else ''
        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            is_staff=True,
            is_superuser=False,
            is_active=True,
        )
        request = self.context.get('request')
        invited_by = request.user if request and request.user.is_authenticated else None
        return InternalRecruiterProfile.objects.create(
            user=user,
            invited_by=invited_by,
            **validated_data,
        )

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        full_name = validated_data.pop('name', None)
        user = instance.user
        user_changed = False
        if 'email' in user_data:
            email = user_data['email'].strip().lower()
            user.email = email
            user.username = email
            user_changed = True
        if 'is_active' in user_data:
            user.is_active = user_data['is_active']
            user_changed = True
        if full_name is not None:
            parts = full_name.strip().split(None, 1)
            user.first_name = parts[0] if parts else ''
            user.last_name = parts[1] if len(parts) > 1 else ''
            user_changed = True
        if user_changed:
            user.save()
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()
        return instance


class AdminActivityLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.SerializerMethodField()

    class Meta:
        model = AdminActivityLog
        fields = [
            'id', 'actor_email', 'action', 'target_type',
            'target_id', 'target_label', 'details', 'created_at',
        ]

    def get_actor_email(self, obj):
        if not obj.actor:
            return 'System'
        return obj.actor.email or obj.actor.username


class AdminCRMApplicationSerializer(serializers.ModelSerializer):
    therapist_name = serializers.SerializerMethodField()
    therapist_email = serializers.EmailField(source='therapist.user.email', read_only=True)
    therapist_phone = serializers.CharField(source='therapist.phone_number', read_only=True)
    therapist_qualifications = serializers.CharField(source='therapist.qualifications', read_only=True)
    vacancy_title = serializers.CharField(source='vacancy.title', read_only=True)
    centre_name = serializers.SerializerMethodField()
    latest_interview = serializers.SerializerMethodField()

    class Meta:
        model = JobApplication
        fields = [
            'id', 'vacancy', 'vacancy_title', 'centre_name',
            'therapist', 'therapist_name', 'therapist_email', 'therapist_phone', 'therapist_qualifications',
            'status', 'cover_note',
            'interview_scheduled_at', 'interview_mode', 'interview_location', 'interview_instructions',
            'latest_interview',
            'offer_status', 'offer_role', 'offer_compensation', 'offer_notes',
            'offer_issued_at', 'offer_responded_at',
            'joining_status', 'joining_date',
            'created_at', 'updated_at',
        ]

    def get_therapist_name(self, obj):
        return f"{obj.therapist.user.first_name} {obj.therapist.user.last_name}".strip() or obj.therapist.user.email

    def get_centre_name(self, obj):
        return obj.vacancy.centre.centre_name if obj.vacancy.centre else 'TheraLink Direct'

    def get_latest_interview(self, obj):
        interview = obj.interviews.first()
        if not interview:
            return None
        return {
            'id': interview.id,
            'scheduled_at': interview.scheduled_at.isoformat() if interview.scheduled_at else None,
            'mode': interview.mode,
            'location_or_link': interview.location_or_link,
            'outcome': interview.outcome,
            'feedback': interview.feedback,
        }


class CommunicationLogSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = CommunicationLog
        fields = [
            'id', 'author', 'author_name', 'target_type', 'target_id',
            'target_label', 'channel', 'summary', 'created_at',
        ]
        read_only_fields = ['id', 'author', 'author_name', 'created_at']

    def get_author_name(self, obj):
        if not obj.author:
            return 'System'
        return f"{obj.author.first_name} {obj.author.last_name}".strip() or obj.author.email or obj.author.username


class FollowUpReminderSerializer(serializers.ModelSerializer):
    owner_name = serializers.SerializerMethodField()
    is_overdue = serializers.SerializerMethodField()

    class Meta:
        model = FollowUpReminder
        fields = [
            'id', 'owner', 'owner_name', 'target_type', 'target_id',
            'target_label', 'due_at', 'note', 'is_completed',
            'completed_at', 'is_overdue', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'owner', 'owner_name', 'completed_at', 'is_overdue', 'created_at', 'updated_at']

    def get_owner_name(self, obj):
        if not obj.owner:
            return 'System'
        return f"{obj.owner.first_name} {obj.owner.last_name}".strip() or obj.owner.email or obj.owner.username

    def get_is_overdue(self, obj):
        from django.utils import timezone
        return bool(not obj.is_completed and obj.due_at and obj.due_at < timezone.now())


class AnnouncementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Announcement
        fields = [
            'id', 'title', 'message', 'badge', 'link_url',
            'is_published', 'display_order', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SupportTicketSerializer(serializers.ModelSerializer):
    category_label = serializers.SerializerMethodField()
    status_label = serializers.SerializerMethodField()

    class Meta:
        model = SupportTicket
        fields = [
            'id', 'requester_name', 'requester_email', 'requester_role',
            'subject', 'category', 'category_label', 'message',
            'status', 'status_label', 'admin_reply', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'status', 'status_label', 'admin_reply', 'created_at', 'updated_at']

    def get_category_label(self, obj):
        return obj.get_category_display()

    def get_status_label(self, obj):
        return obj.get_status_display()


class AdminSupportTicketSerializer(serializers.ModelSerializer):
    category_label = serializers.SerializerMethodField()
    status_label = serializers.SerializerMethodField()
    assigned_to_email = serializers.EmailField(source='assigned_to.email', read_only=True, default='')
    assigned_to_name = serializers.SerializerMethodField()

    class Meta:
        model = SupportTicket
        fields = [
            'id', 'user', 'requester_name', 'requester_email', 'requester_role',
            'subject', 'category', 'category_label', 'message',
            'status', 'status_label', 'assigned_to', 'assigned_to_email',
            'assigned_to_name', 'admin_reply', 'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'user', 'requester_name', 'requester_email', 'requester_role',
            'subject', 'category', 'category_label', 'message',
            'assigned_to_email', 'assigned_to_name', 'created_at', 'updated_at',
        ]

    def get_category_label(self, obj):
        return obj.get_category_display()

    def get_status_label(self, obj):
        return obj.get_status_display()

    def get_assigned_to_name(self, obj):
        if not obj.assigned_to:
            return ''
        return f"{obj.assigned_to.first_name} {obj.assigned_to.last_name}".strip() or obj.assigned_to.email


class PlatformPaymentSerializer(serializers.ModelSerializer):
    payment_type_label = serializers.CharField(source='get_payment_type_display', read_only=True)
    status_label = serializers.CharField(source='get_status_display', read_only=True)
    vacancy_title = serializers.CharField(source='vacancy.title', read_only=True, default='')
    recruitment_role = serializers.CharField(source='recruitment_request.role', read_only=True, default='')

    class Meta:
        model = PlatformPayment
        fields = [
            'id',
            'payment_type',
            'payment_type_label',
            'description',
            'order_id',
            'payment_id',
            'amount',
            'gst_rate',
            'gst_amount',
            'total_amount',
            'status',
            'status_label',
            'vacancy',
            'vacancy_title',
            'recruitment_request',
            'recruitment_role',
            'paid_at',
            'created_at',
        ]


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = [
            'id',
            'invoice_number',
            'receipt_number',
            'customer_name',
            'customer_email',
            'billing_address',
            'customer_gstin',
            'description',
            'subtotal',
            'gst_rate',
            'gst_amount',
            'total_amount',
            'issued_at',
        ]


class ExpenseRecordSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source='get_category_display', read_only=True)
    recorded_by_email = serializers.EmailField(source='recorded_by.email', read_only=True, default='')

    class Meta:
        model = ExpenseRecord
        fields = [
            'id',
            'title',
            'category',
            'category_label',
            'amount',
            'expense_date',
            'reference',
            'notes',
            'recorded_by_email',
            'created_at',
        ]
        read_only_fields = ['id', 'category_label', 'recorded_by_email', 'created_at']


class AdminPayoutRequestSerializer(serializers.ModelSerializer):
    partner_company = serializers.CharField(source='partner.company_name', read_only=True)
    partner_email = serializers.EmailField(source='partner.user.email', read_only=True)
    status_label = serializers.CharField(source='get_status_display', read_only=True)
    method_label = serializers.CharField(source='get_payout_method_display', read_only=True)

    class Meta:
        model = PayoutRequest
        fields = [
            'id',
            'partner',
            'partner_company',
            'partner_email',
            'amount',
            'payout_method',
            'method_label',
            'payout_details',
            'status',
            'status_label',
            'reference_number',
            'admin_notes',
            'created_at',
            'updated_at',
        ]


class AdminPartnerSupportTicketSerializer(serializers.ModelSerializer):
    partner_company = serializers.CharField(source='partner.company_name', read_only=True)
    partner_email = serializers.EmailField(source='partner.user.email', read_only=True)
    category_label = serializers.SerializerMethodField()
    status_label = serializers.SerializerMethodField()
    assigned_to_email = serializers.EmailField(source='assigned_to.email', read_only=True, default='')
    assigned_to_name = serializers.SerializerMethodField()

    class Meta:
        model = PartnerSupportTicket
        fields = [
            'id', 'partner', 'partner_company', 'partner_email',
            'subject', 'category', 'category_label', 'message',
            'status', 'status_label', 'assigned_to', 'assigned_to_email',
            'assigned_to_name', 'admin_reply', 'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'partner', 'partner_company', 'partner_email',
            'subject', 'category', 'category_label', 'message',
            'assigned_to_email', 'assigned_to_name', 'created_at', 'updated_at',
        ]

    def get_category_label(self, obj):
        return obj.get_category_display()

    def get_status_label(self, obj):
        return obj.get_status_display()

    def get_assigned_to_name(self, obj):
        if not obj.assigned_to:
            return ''
        return f"{obj.assigned_to.first_name} {obj.assigned_to.last_name}".strip() or obj.assigned_to.email


class PlatformPaymentSerializer(serializers.ModelSerializer):
    payment_type_label = serializers.CharField(source='get_payment_type_display', read_only=True)
    status_label = serializers.CharField(source='get_status_display', read_only=True)
    vacancy_title = serializers.CharField(source='vacancy.title', read_only=True, default='')
    recruitment_role = serializers.CharField(source='recruitment_request.role', read_only=True, default='')

    class Meta:
        model = PlatformPayment
        fields = [
            'id',
            'payment_type',
            'payment_type_label',
            'description',
            'order_id',
            'payment_id',
            'amount',
            'gst_rate',
            'gst_amount',
            'total_amount',
            'status',
            'status_label',
            'vacancy',
            'vacancy_title',
            'recruitment_request',
            'recruitment_role',
            'paid_at',
            'created_at',
        ]


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = [
            'id',
            'invoice_number',
            'receipt_number',
            'customer_name',
            'customer_email',
            'billing_address',
            'customer_gstin',
            'description',
            'subtotal',
            'gst_rate',
            'gst_amount',
            'total_amount',
            'issued_at',
        ]


class ExpenseRecordSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source='get_category_display', read_only=True)
    recorded_by_email = serializers.EmailField(source='recorded_by.email', read_only=True, default='')

    class Meta:
        model = ExpenseRecord
        fields = [
            'id',
            'title',
            'category',
            'category_label',
            'amount',
            'expense_date',
            'reference',
            'notes',
            'recorded_by_email',
            'created_at',
        ]
        read_only_fields = ['id', 'category_label', 'recorded_by_email', 'created_at']


class AdminPayoutRequestSerializer(serializers.ModelSerializer):
    partner_company = serializers.CharField(source='partner.company_name', read_only=True)
    partner_email = serializers.EmailField(source='partner.user.email', read_only=True)
    status_label = serializers.CharField(source='get_status_display', read_only=True)
    method_label = serializers.CharField(source='get_payout_method_display', read_only=True)

    class Meta:
        model = PayoutRequest
        fields = [
            'id',
            'partner',
            'partner_company',
            'partner_email',
            'amount',
            'payout_method',
            'method_label',
            'payout_details',
            'status',
            'status_label',
            'reference_number',
            'admin_notes',
            'created_at',
            'updated_at',
        ]










