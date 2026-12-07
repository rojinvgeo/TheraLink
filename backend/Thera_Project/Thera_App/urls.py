from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from .views import (
    InquiryCreateView,
    VacancyListView,
    AdminInquiryViewSet,
    AdminVacancyViewSet,
    health_check_view,
    PartnerRegisterView,
    AdminPartnerListView,
    PaymentVerifyView,
    PaymentRetryView,
    RazorpayWebhookView,
    PartnerCheckAuthView,
    PartnerDashboardOverviewView,
    PartnerCandidateListView,
    PartnerCandidateDetailView,
    PartnerCandidateRequestView,
    PartnerProfileUpdateView,
    TestimonialListView,
    PartnerCentreListView,
    FAQListView,
    BlogArticleListView,
    BlogArticleDetailView,
    TherapistRegisterView,
    TherapistVerifyOTPView,
    TherapistResendOTPView,
    TherapistLoginView,
    TherapistLogoutView,
    TherapistCheckAuthView,
    TherapistDashboardOverviewView,
    TherapistProfileDetailView,
    TherapistDocumentView,
    AdminTherapistListView,
    AdminTherapistVerifyView
)

router = DefaultRouter()
router.register('admin/inquiries', AdminInquiryViewSet, basename='admin-inquiry')
router.register('admin/vacancies', AdminVacancyViewSet, basename='admin-vacancy')

urlpatterns = [
    path('inquiries/', InquiryCreateView.as_view(), name='inquiry-create'),
    path('vacancies/', VacancyListView.as_view(), name='vacancy-list'),
    path('auth/login/', obtain_auth_token, name='auth-login'),
    path('health/', health_check_view, name='health-check'),
    path('partner/register/', PartnerRegisterView.as_view(), name='partner-register'),
    path('partner/payment/verify/', PaymentVerifyView.as_view(), name='partner-payment-verify'),
    path('partner/payment/retry/', PaymentRetryView.as_view(), name='partner-payment-retry'),
    path('partner/payment/webhook/', RazorpayWebhookView.as_view(), name='partner-payment-webhook'),
    path('partner/check-auth/', PartnerCheckAuthView.as_view(), name='partner-check-auth'),
    path('partner/dashboard/', PartnerDashboardOverviewView.as_view(), name='partner-dashboard-overview'),
    path('partner/candidates/', PartnerCandidateListView.as_view(), name='partner-candidates-list'),
    path('partner/candidates/<int:pk>/', PartnerCandidateDetailView.as_view(), name='partner-candidate-detail'),
    path('partner/requests/', PartnerCandidateRequestView.as_view(), name='partner-candidate-requests'),
    path('partner/profile/', PartnerProfileUpdateView.as_view(), name='partner-profile-update'),
    path('admin/partners/', AdminPartnerListView.as_view(), name='admin-partners-list'),
    path('testimonials/', TestimonialListView.as_view(), name='testimonial-list'),
    path('partner-centres/', PartnerCentreListView.as_view(), name='partner-centre-list'),
    path('faqs/', FAQListView.as_view(), name='faq-list'),
    path('blog/', BlogArticleListView.as_view(), name='blog-list'),
    path('blog/<slug:slug>/', BlogArticleDetailView.as_view(), name='blog-detail'),
    path('therapist/register/', TherapistRegisterView.as_view(), name='therapist-register'),
    path('therapist/verify-otp/', TherapistVerifyOTPView.as_view(), name='therapist-verify-otp'),
    path('therapist/resend-otp/', TherapistResendOTPView.as_view(), name='therapist-resend-otp'),
    path('therapist/login/', TherapistLoginView.as_view(), name='therapist-login'),
    path('therapist/logout/', TherapistLogoutView.as_view(), name='therapist-logout'),
    path('therapist/check-auth/', TherapistCheckAuthView.as_view(), name='therapist-check-auth'),
    path('therapist/dashboard/', TherapistDashboardOverviewView.as_view(), name='therapist-dashboard-overview'),
    path('therapist/profile/', TherapistProfileDetailView.as_view(), name='therapist-profile-detail'),
    path('therapist/documents/', TherapistDocumentView.as_view(), name='therapist-documents'),
    path('admin/therapists/', AdminTherapistListView.as_view(), name='admin-therapist-list'),
    path('admin/therapists/<int:pk>/', AdminTherapistVerifyView.as_view(), name='admin-therapist-verify'),
    path('', include(router.urls)),
]


