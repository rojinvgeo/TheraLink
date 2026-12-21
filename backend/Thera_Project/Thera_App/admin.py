from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User
from .models import Inquiry, Vacancy, PartnerProfile, Testimonial, PartnerCentre, FAQ, BlogArticle, TherapistProfile, SavedJob, JobApplication, JobAlertPreference, CentreProfile, Candidate, CandidateRequest

class PartnerProfileInline(admin.StackedInline):
    model = PartnerProfile
    can_delete = False
    verbose_name_plural = 'Recruitment Partner Details'
    fk_name = 'user'

# Unregister default User admin
admin.site.unregister(User)

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    inlines = (PartnerProfileInline,)
    list_display = BaseUserAdmin.list_display + ('get_company_name', 'get_phone_number', 'get_payment_status', 'get_razorpay_order_id', 'get_subscription_status')
    search_fields = BaseUserAdmin.search_fields + ('partner_profile__company_name', 'partner_profile__phone_number')
    list_filter = BaseUserAdmin.list_filter + ('date_joined',)

    def get_company_name(self, obj):
        try:
            return obj.partner_profile.company_name
        except PartnerProfile.DoesNotExist:
            return '-'
    get_company_name.short_description = 'Company Name'

    def get_phone_number(self, obj):
        try:
            return obj.partner_profile.phone_number
        except PartnerProfile.DoesNotExist:
            return '-'
    get_phone_number.short_description = 'Phone Number'

    def get_payment_status(self, obj):
        try:
            payment = obj.partner_profile.payments.order_by('-created_at').first()
            return payment.status if payment else 'No Payment'
        except (AttributeError, PartnerProfile.DoesNotExist):
            return '-'
    get_payment_status.short_description = 'Payment Status'

    def get_razorpay_order_id(self, obj):
        try:
            payment = obj.partner_profile.payments.order_by('-created_at').first()
            return payment.order_id if payment else '-'
        except (AttributeError, PartnerProfile.DoesNotExist):
            return '-'
    get_razorpay_order_id.short_description = 'Razorpay Order ID'

    def get_subscription_status(self, obj):
        try:
            sub = obj.partner_profile.subscription
            if sub.is_active:
                return f"Active (Exp: {sub.expiry_date.strftime('%Y-%m-%d')})"
            return "Inactive"
        except (AttributeError, PartnerProfile.DoesNotExist):
            return '-'
    get_subscription_status.short_description = 'Subscription Status'


@admin.register(Vacancy)
class VacancyAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'partner', 'status', 'is_featured', 'specialisation', 'location', 'employment_type', 'posted_at', 'display_order')
    list_filter = ('status', 'is_featured', 'employment_type', 'specialisation', 'partner', 'posted_at')
    search_fields = ('title', 'slug', 'specialisation', 'location', 'summary', 'description', 'partner__company_name')
    prepopulated_fields = {'slug': ('title',)}

@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'inquiry_type', 'status', 'created_at', 'vacancy')
    list_filter = ('inquiry_type', 'status', 'created_at')
    search_fields = ('name', 'email', 'phone', 'organization_name', 'message')
    raw_id_fields = ('vacancy',)


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ('name', 'role', 'is_approved', 'display_order', 'created_at')
    list_filter = ('is_approved', 'created_at')
    search_fields = ('name', 'role', 'quote')


@admin.register(PartnerCentre)
class PartnerCentreAdmin(admin.ModelAdmin):
    list_display = ('name', 'location', 'is_verified', 'display_order', 'created_at')
    list_filter = ('is_verified', 'created_at')
    search_fields = ('name', 'location', 'description')


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ('question', 'category', 'is_published', 'display_order', 'created_at')
    list_filter = ('category', 'is_published')
    search_fields = ('question', 'answer')


@admin.register(BlogArticle)
class BlogArticleAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'category', 'is_published', 'published_at', 'created_at')
    list_filter = ('is_published', 'category', 'published_at')
    search_fields = ('title', 'slug', 'category', 'summary', 'content')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(TherapistProfile)
class TherapistProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'phone_number', 'is_verified', 'verification_status', 'verified_at', 'created_at')
    list_filter = ('is_verified', 'verification_status', 'created_at')
    list_editable = ('verification_status',)
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'phone_number', 'license_number')


@admin.register(SavedJob)
class SavedJobAdmin(admin.ModelAdmin):
    list_display = ('therapist', 'vacancy', 'created_at')
    search_fields = ('therapist__user__email', 'vacancy__title')


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = (
        'therapist', 'vacancy', 'status', 'interview_scheduled_at',
        'offer_status', 'joining_status', 'created_at',
    )
    list_filter = ('status', 'offer_status', 'joining_status', 'interview_mode', 'created_at')
    search_fields = ('therapist__user__email', 'vacancy__title', 'cover_note')


@admin.register(JobAlertPreference)
class JobAlertPreferenceAdmin(admin.ModelAdmin):
    list_display = ('therapist', 'is_enabled', 'email_alerts', 'whatsapp_alerts', 'updated_at')
    list_filter = ('is_enabled', 'email_alerts', 'whatsapp_alerts')
    search_fields = ('therapist__user__email',)


@admin.register(CentreProfile)
class CentreProfileAdmin(admin.ModelAdmin):
    list_display = ('centre_name', 'user', 'location', 'phone_number', 'verification_status', 'is_verified', 'created_at')
    list_filter = ('verification_status', 'is_verified', 'created_at')
    list_editable = ('verification_status',)
    search_fields = ('centre_name', 'user__email', 'location', 'phone_number')


@admin.register(Candidate)
class CandidateAdmin(admin.ModelAdmin):
    list_display = ('first_name', 'last_name', 'email', 'job_role', 'location', 'experience_years', 'status', 'created_at')
    list_filter = ('status', 'location', 'created_at')
    list_editable = ('status',)
    search_fields = ('first_name', 'last_name', 'email', 'job_role', 'skills', 'location')


@admin.register(CandidateRequest)
class CandidateRequestAdmin(admin.ModelAdmin):
    list_display = ('partner', 'candidate', 'status', 'created_at', 'updated_at')
    list_filter = ('status', 'created_at')
    list_editable = ('status',)
    search_fields = ('partner__company_name', 'candidate__first_name', 'candidate__last_name', 'candidate__email', 'notes')



