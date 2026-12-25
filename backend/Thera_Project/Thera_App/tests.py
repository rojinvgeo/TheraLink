from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth.models import User
from unittest.mock import patch, MagicMock
from rest_framework.authtoken.models import Token
from .models import Inquiry, Vacancy, PartnerProfile, PartnerSubscription, RazorpayPayment, Testimonial, PartnerCentre, FAQ, BlogArticle, TherapistProfile, TherapistOTP, TherapistCertificate, SavedJob, JobApplication, CentreProfile, Interview, TherapistReferral, InternalRecruiterProfile, AdminActivityLog, Candidate, CandidateRequest, CommunicationLog, FollowUpReminder
from django.utils import timezone

class InquiryAPITests(APITestCase):
    def setUp(self):
        self.create_url = reverse('inquiry-create')
        self.health_url = reverse('health-check')

    def test_create_inquiry_success(self):
        data = {
            'inquiry_type': 'therapist',
            'name': 'Alice Smith',
            'email': 'alice@example.com',
            'phone': '123-456-7890',
            'message': 'Interested in occupational therapy placements.',
            'consent': True,
        }
        response = self.client.post(self.create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Inquiry.objects.count(), 1)
        self.assertEqual(Inquiry.objects.get().name, 'Alice Smith')

    def test_create_inquiry_missing_contact_info(self):
        data = {
            'inquiry_type': 'family',
            'name': 'Bob Jones',
            'message': 'Looking for a physical therapist.',
            'consent': True,
        }
        response = self.client.post(self.create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('contact', response.data)

    def test_create_inquiry_with_only_email_passes(self):
        data = {
            'inquiry_type': 'other',
            'name': 'Carol White',
            'email': 'carol@example.com',
            'message': 'General query.',
            'consent': True,
        }
        response = self.client.post(self.create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_inquiry_with_only_phone_passes(self):
        data = {
            'inquiry_type': 'organization',
            'name': 'David Miller',
            'phone': '555-019-2834',
            'message': 'Clinic staffing inquiry.',
            'consent': True,
        }
        response = self.client.post(self.create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_public_read_disallowed(self):
        # GET should be disallowed
        response = self.client.get(self.create_url)
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_health_check_endpoint(self):
        response = self.client.get(self.health_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {"status": "healthy"})


class VacancyAPITests(APITestCase):
    def setUp(self):
        self.list_url = reverse('vacancy-list')
        
        # Create active, draft, and closed vacancies
        self.active_vacancy = Vacancy.objects.create(
            title="Speech Pathologist",
            slug="speech-language-pathologist",
            status="active",
            summary="Active SLP vacancy."
        )
        self.draft_vacancy = Vacancy.objects.create(
            title="Draft OT Role",
            slug="draft-ot-role",
            status="draft",
            summary="Draft OT vacancy."
        )
        
        # Create staff user
        self.staff_user = User.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='admin123'
        )
        self.token = Token.objects.create(user=self.staff_user)

    def test_public_list_active_only(self):
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['slug'], 'speech-language-pathologist')

    def test_public_create_vacancy_disallowed(self):
        data = {
            'title': 'New PT',
            'slug': 'new-pt',
            'status': 'active',
            'summary': 'New vacancy summary'
        }
        response = self.client.post(self.list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_inquiry_create_auto_links_vacancy(self):
        create_inquiry_url = reverse('inquiry-create')
        data = {
            'inquiry_type': 'therapist',
            'name': 'James Miller',
            'email': 'james@example.com',
            'message': 'Applying for SLP',
            'consent': True,
            'vacancy_context': 'speech-language-pathologist'
        }
        response = self.client.post(create_inquiry_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        inquiry = Inquiry.objects.get(name='James Miller')
        self.assertEqual(inquiry.vacancy, self.active_vacancy)
        self.assertEqual(inquiry.vacancy_context, 'speech-language-pathologist')

    def test_admin_endpoints_require_token(self):
        admin_inquiries_url = reverse('admin-inquiry-list')
        response = self.client.get(admin_inquiries_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_staff_can_manage_data(self):
        # List inquiries as admin
        admin_inquiries_url = reverse('admin-inquiry-list')
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)
        response = self.client.get(admin_inquiries_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Create vacancy as admin
        admin_vacancies_url = reverse('admin-vacancy-list')
        data = {
            'title': 'Behavioral Therapist',
            'slug': 'behavioral-therapist',
            'status': 'active',
            'summary': 'BCBA clinical job description.'
        }
        response = self.client.post(admin_vacancies_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Vacancy.objects.filter(slug='behavioral-therapist').count(), 1)

    def test_search_filter_featured_and_latest_ordering(self):
        from datetime import timedelta
        from django.utils import timezone

        now = timezone.now()
        self.active_vacancy.posted_at = now - timedelta(days=5)
        self.active_vacancy.location = "Bengaluru, India"
        self.active_vacancy.employment_type = "full_time"
        self.active_vacancy.specialisation = "Speech Therapy"
        self.active_vacancy.is_featured = False
        self.active_vacancy.save()

        featured_older = Vacancy.objects.create(
            title="Senior Occupational Therapist",
            slug="senior-ot",
            status="active",
            location="Chennai, India",
            employment_type="part_time",
            specialisation="Occupational Therapy",
            is_featured=True,
            posted_at=now - timedelta(days=3),
            summary="Pediatric OT clinic role.",
        )
        newest_non_featured = Vacancy.objects.create(
            title="Behavioral Specialist",
            slug="behavioral-specialist",
            status="active",
            location="Bengaluru, India",
            employment_type="contract",
            specialisation="Behavioral Therapy",
            is_featured=False,
            posted_at=now - timedelta(hours=2),
            summary="In-home ABA placement.",
        )
        # Hidden vacancies matching search/featured must stay excluded
        Vacancy.objects.create(
            title="Closed Featured Therapist",
            slug="closed-featured",
            status="closed",
            location="Bengaluru, India",
            specialisation="Speech Therapy",
            is_featured=True,
            summary="Closed role.",
        )
        Vacancy.objects.create(
            title="Future Therapist",
            slug="future-therapist",
            status="active",
            location="Bengaluru, India",
            is_featured=True,
            posted_at=now + timedelta(days=2),
            summary="Scheduled future role.",
        )
        Vacancy.objects.create(
            title="Expired Therapist",
            slug="expired-therapist",
            status="active",
            location="Bengaluru, India",
            is_featured=True,
            closes_at=now - timedelta(days=1),
            summary="Expired role.",
        )

        # Default ordering puts featured first, then newest active roles
        resp = self.client.get(self.list_url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [v['slug'] for v in resp.data],
            [featured_older.slug, newest_non_featured.slug, self.active_vacancy.slug],
        )

        # sort=latest returns most recently posted active roles first
        resp_latest = self.client.get(self.list_url, {'sort': 'latest'})
        self.assertEqual(resp_latest.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [v['slug'] for v in resp_latest.data],
            [newest_non_featured.slug, featured_older.slug, self.active_vacancy.slug],
        )

        # Keyword search across title / summary / specialisation
        resp_search = self.client.get(self.list_url, {'search': 'Pediatric'})
        self.assertEqual([v['slug'] for v in resp_search.data], [featured_older.slug])

        # Filter by location, employment_type, specialisation, featured
        resp_loc = self.client.get(self.list_url, {'location': 'Bengaluru'})
        self.assertEqual(
            {v['slug'] for v in resp_loc.data},
            {self.active_vacancy.slug, newest_non_featured.slug},
        )
        resp_type = self.client.get(self.list_url, {'employment_type': 'contract'})
        self.assertEqual([v['slug'] for v in resp_type.data], [newest_non_featured.slug])
        resp_spec = self.client.get(self.list_url, {'specialisation': 'Speech Therapy'})
        self.assertEqual([v['slug'] for v in resp_spec.data], [self.active_vacancy.slug])
        resp_feat = self.client.get(self.list_url, {'featured': 'true'})
        self.assertEqual([v['slug'] for v in resp_feat.data], [featured_older.slug])


class PartnerRegistrationAPITests(APITestCase):
    def setUp(self):
        self.register_url = reverse('partner-register')

    def test_register_partner_success(self):
        data = {
            'name': 'John Doe',
            'email': 'john@partner.com',
            'phone_number': '1234567890',
            'password': 'password123',
            'confirm_password': 'password123',
            'company_name': 'Global Recruitment Ltd',
            'website': 'https://globalrec.com',
            'country': 'United Kingdom'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email='john@partner.com').exists())
        user = User.objects.get(email='john@partner.com')
        self.assertEqual(user.first_name, 'John')
        self.assertEqual(user.last_name, 'Doe')
        self.assertEqual(user.partner_profile.company_name, 'Global Recruitment Ltd')
        self.assertEqual(user.partner_profile.phone_number, '1234567890')
        self.assertEqual(user.partner_profile.website, 'https://globalrec.com')
        self.assertEqual(user.partner_profile.country, 'United Kingdom')

    def test_register_partner_password_mismatch(self):
        data = {
            'name': 'John Doe',
            'email': 'john@partner.com',
            'phone_number': '1234567890',
            'password': 'password123',
            'confirm_password': 'different_password',
            'company_name': 'Global Recruitment Ltd',
            'website': 'https://globalrec.com',
            'country': 'United Kingdom'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('confirm_password', response.data)

    def test_register_partner_duplicate_email(self):
        # Create existing user
        User.objects.create_user(username='existing@partner.com', email='existing@partner.com', password='password123')
        data = {
            'name': 'Another User',
            'email': 'existing@partner.com',
            'phone_number': '1234567890',
            'password': 'password123',
            'confirm_password': 'password123',
            'company_name': 'Another Agency',
            'website': '',
            'country': 'India'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)


class AdminPartnerListViewTests(APITestCase):
    def setUp(self):
        self.list_url = reverse('admin-partners-list')
        
        # Create standard user with partner profile
        self.partner_user = User.objects.create_user(
            username='partner@test.com',
            email='partner@test.com',
            password='password123',
            first_name='Jane',
            last_name='Partner'
        )
        self.profile = PartnerProfile.objects.create(
            user=self.partner_user,
            phone_number='1234567890',
            company_name='Partner Agency Inc.',
            website='https://partneragency.com',
            country='Canada'
        )
        
        # Create token for authentication
        self.partner_token, _ = Token.objects.get_or_create(user=self.partner_user)
        
        # Create staff user
        self.staff_user = User.objects.create_superuser(
            username='admin@test.com',
            email='admin@test.com',
            password='password123'
        )
        self.staff_token, _ = Token.objects.get_or_create(user=self.staff_user)

    def test_list_partners_unauthenticated(self):
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_list_partners_non_staff_forbidden(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.partner_token.key)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_list_partners_staff_success(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.staff_token.key)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['company_name'], 'Partner Agency Inc.')
        self.assertEqual(response.data[0]['name'], 'Jane Partner')
        self.assertEqual(response.data[0]['country'], 'Canada')


class RazorpayIntegrationTests(APITestCase):
    def setUp(self):
        self.register_url = reverse('partner-register')
        self.verify_url = reverse('partner-payment-verify')
        self.retry_url = reverse('partner-payment-retry')
        self.webhook_url = reverse('partner-payment-webhook')

    @patch('razorpay.Client')
    def test_register_partner_creates_razorpay_order(self, mock_razorpay_client):
        # Configure mock order response
        mock_order = MagicMock()
        mock_order.create.return_value = {'id': 'order_test123'}
        mock_razorpay_client.return_value.order = mock_order

        data = {
            'name': 'Jane Partner',
            'email': 'jane@partner.com',
            'phone_number': '9876543210',
            'password': 'password123',
            'confirm_password': 'password123',
            'company_name': 'Jane Recruiting Agency',
            'website': 'https://jane.com',
            'country': 'Canada'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['razorpay_order_id'], 'order_test123')
        
        # Verify db log
        payment = RazorpayPayment.objects.get(order_id='order_test123')
        self.assertEqual(payment.status, 'created')

    @patch('razorpay.Client')
    def test_payment_verification_success(self, mock_razorpay_client):
        # Configure mock verify response (raises no error)
        mock_razorpay_client.return_value.utility.verify_payment_signature.return_value = True

        # Precreate partner and payment order log
        user = User.objects.create_user(username='test_user@example.com', email='test_user@example.com', password='password123')
        partner = PartnerProfile.objects.create(user=user, phone_number='123', company_name='A1')
        payment = RazorpayPayment.objects.create(partner=partner, order_id='order_test123', amount=2500)

        verify_data = {
            'razorpay_order_id': 'order_test123',
            'razorpay_payment_id': 'pay_test123',
            'razorpay_signature': 'sig_test123'
        }
        response = self.client.post(self.verify_url, verify_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Verify status captured and subscription active
        payment.refresh_from_db()
        self.assertEqual(payment.status, 'captured')
        self.assertEqual(payment.payment_id, 'pay_test123')
        
        sub = PartnerSubscription.objects.get(partner=partner)
        self.assertTrue(sub.is_active)
        self.assertIsNotNone(sub.expiry_date)

    @patch('razorpay.Client')
    def test_payment_verification_failed_signature(self, mock_razorpay_client):
        # Make signature verification raise an exception
        from razorpay.errors import SignatureVerificationError
        mock_razorpay_client.return_value.utility.verify_payment_signature.side_effect = SignatureVerificationError('Invalid signature')

        user = User.objects.create_user(username='test_user@example.com', email='test_user@example.com', password='password123')
        partner = PartnerProfile.objects.create(user=user, phone_number='123', company_name='A1')
        payment = RazorpayPayment.objects.create(partner=partner, order_id='order_test123', amount=2500)

        verify_data = {
            'razorpay_order_id': 'order_test123',
            'razorpay_payment_id': 'pay_test123',
            'razorpay_signature': 'sig_test123'
        }
        response = self.client.post(self.verify_url, verify_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        payment.refresh_from_db()
        self.assertEqual(payment.status, 'failed')

    @patch('razorpay.Client')
    def test_payment_retry_generates_new_order(self, mock_razorpay_client):
        mock_order = MagicMock()
        mock_order.create.return_value = {'id': 'order_retry123'}
        mock_razorpay_client.return_value.order = mock_order

        user = User.objects.create_user(username='test_user@example.com', email='test_user@example.com', password='password123')
        partner = PartnerProfile.objects.create(user=user, phone_number='123', company_name='A1')

        response = self.client.post(self.retry_url, {'email': 'test_user@example.com'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['razorpay_order_id'], 'order_retry123')
        self.assertFalse(response.data['already_active'])

    def test_payment_retry_already_active_subscription(self):
        user = User.objects.create_user(username='test_user@example.com', email='test_user@example.com', password='password123')
        partner = PartnerProfile.objects.create(user=user, phone_number='123', company_name='A1')
        sub = PartnerSubscription.objects.create(partner=partner, is_active=True)

        response = self.client.post(self.retry_url, {'email': 'test_user@example.com'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['already_active'])


from rest_framework.authtoken.models import Token
from .models import Candidate, CandidateRequest

class RecruitmentPartnerDashboardTests(APITestCase):
    def setUp(self):
        self.login_url = reverse('auth-login')
        self.check_auth_url = reverse('partner-check-auth')
        self.dashboard_url = reverse('partner-dashboard-overview')
        self.candidates_url = reverse('partner-candidates-list')
        self.requests_url = reverse('partner-candidate-requests')
        self.profile_url = reverse('partner-profile-update')

        # Create two test users: one with active sub, one with no sub
        self.user_active = User.objects.create_user(username='partner_active@example.com', email='partner_active@example.com', password='password123')
        self.partner_active = PartnerProfile.objects.create(user=self.user_active, phone_number='111', company_name='Active Partner Ltd')
        self.sub_active = PartnerSubscription.objects.create(partner=self.partner_active, is_active=True, amount=2500.00)
        self.token_active = Token.objects.create(user=self.user_active)

        self.user_inactive = User.objects.create_user(username='partner_inactive@example.com', email='partner_inactive@example.com', password='password123')
        self.partner_inactive = PartnerProfile.objects.create(user=self.user_inactive, phone_number='222', company_name='Inactive Partner Ltd')
        self.token_inactive = Token.objects.create(user=self.user_inactive)

        # Populate a couple of test candidates
        self.candidate1 = Candidate.objects.create(
            first_name='John', last_name='Doe', email='john@example.com', phone_number='1234',
            job_role='Speech Therapist', location='New York', experience_years=5, skills='Pediatrics, AAC'
        )
        self.candidate2 = Candidate.objects.create(
            first_name='Jane', last_name='Smith', email='jane@example.com', phone_number='5678',
            job_role='Occupational Therapist', location='Chicago', experience_years=3, skills='Sensory, ADHD'
        )

    def test_partner_check_auth_active(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_active.key)
        response = self.client.get(self.check_auth_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertTrue(response.data['has_active_subscription'])

    def test_partner_check_auth_inactive(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_inactive.key)
        response = self.client.get(self.check_auth_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertFalse(response.data['has_active_subscription'])

    def test_partner_dashboard_overview_blocked_for_inactive(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_inactive.key)
        response = self.client.get(self.dashboard_url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_partner_dashboard_overview_success(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_active.key)
        response = self.client.get(self.dashboard_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['partner']['company_name'], 'Active Partner Ltd')
        self.assertTrue(response.data['subscription']['is_active'])

    def test_candidates_list_filtering(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_active.key)
        # Fetch all (7 seeded from migration + 2 created in setUp)
        response = self.client.get(self.candidates_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 9)

        # Filter by role (includes manually created + 2 migration seeded speech therapists)
        response = self.client.get(self.candidates_url, {'job_role': 'Speech Therapist'})
        self.assertEqual(len(response.data), 3)
        self.assertEqual(response.data[0]['first_name'], 'Aisha')

    def test_create_candidate_request_success(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_active.key)
        request_data = {
            'candidate': self.candidate1.id,
            'request_notes': 'Need speech therapist for school.'
        }
        response = self.client.post(self.requests_url, request_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['candidate'], self.candidate1.id)

        # Verify duplicate blocks
        response2 = self.client.post(self.requests_url, request_data, format='json')
        self.assertEqual(response2.status_code, status.HTTP_400_BAD_REQUEST)

    def test_profile_update(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_active.key)
        # Get profile
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Update profile
        update_data = {
            'first_name': 'Arjun',
            'last_name': 'Mehta',
            'phone_number': '9999999999',
            'company_name': 'Active Partner Renovated',
            'website': 'https://activepartner.com',
            'country': 'India'
        }
        response = self.client.put(self.profile_url, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['company_name'], 'Active Partner Renovated')
        
        self.user_active.refresh_from_db()
        self.assertEqual(self.user_active.first_name, 'Arjun')


class ShowcaseAPITests(APITestCase):
    def setUp(self):
        self.testimonials_url = reverse('testimonial-list')
        self.centres_url = reverse('partner-centre-list')

        Testimonial.objects.create(
            name='Dr. Meera Nair',
            role='Speech-Language Pathologist',
            quote='TheraLink verified my credentials quickly and matched me with a great clinic.',
            is_approved=True,
            display_order=1,
        )
        Testimonial.objects.create(
            name='Hidden User',
            role='Therapist',
            quote='Pending review quote.',
            is_approved=False,
            display_order=2,
        )

        PartnerCentre.objects.create(
            name='BrightSteps Child Development Centre',
            location='Bengaluru, India',
            description='Multidisciplinary pediatric therapy centre.',
            is_verified=True,
            display_order=1,
        )
        PartnerCentre.objects.create(
            name='Unverified Clinic',
            location='Pune, India',
            is_verified=False,
            display_order=2,
        )

    def test_public_testimonials_returns_approved_only(self):
        response = self.client.get(self.testimonials_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Dr. Meera Nair')

    def test_public_partner_centres_returns_verified_only(self):
        response = self.client.get(self.centres_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'BrightSteps Child Development Centre')

    def test_public_write_disallowed(self):
        res1 = self.client.post(self.testimonials_url, {'name': 'X', 'role': 'Y', 'quote': 'Z'}, format='json')
        res2 = self.client.post(self.centres_url, {'name': 'X', 'location': 'Y'}, format='json')
        self.assertEqual(res1.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.assertEqual(res2.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)


class ContentAPITests(APITestCase):
    def setUp(self):
        from datetime import timedelta

        self.faq_url = reverse('faq-list')
        self.blog_url = reverse('blog-list')
        now = timezone.now()

        self.pub_faq = FAQ.objects.create(
            category='therapists',
            question='Published therapist question?',
            answer='Published answer.',
            display_order=10,
            is_published=True,
        )
        self.draft_faq = FAQ.objects.create(
            category='partners',
            question='Hidden draft FAQ?',
            answer='Should not be returned.',
            display_order=1,
            is_published=False,
        )

        self.older_post = BlogArticle.objects.create(
            title='Preparing Your Pediatric SLP Portfolio',
            slug='preparing-pediatric-slp-portfolio',
            category='Career Advice',
            summary='Checklist for showcasing pediatric speech credentials.',
            content='Full guide paragraph one.\n\nFull guide paragraph two.',
            is_published=True,
            published_at=now - timedelta(days=2),
        )
        self.newer_post = BlogArticle.objects.create(
            title='Transitioning to School-Based Therapy',
            slug='transitioning-school-based-therapy',
            category='Practice Insights',
            summary='Key differences in caseload and IEP coordination.',
            content='Detailed school-based practice advice.',
            is_published=True,
            published_at=now - timedelta(hours=3),
        )
        self.draft_post = BlogArticle.objects.create(
            title='Unpublished Draft Article',
            slug='unpublished-draft-article',
            category='Career Advice',
            summary='Draft summary.',
            content='Draft body.',
            is_published=False,
        )
        self.future_post = BlogArticle.objects.create(
            title='Scheduled Future Article',
            slug='scheduled-future-article',
            category='Career Advice',
            summary='Future summary.',
            content='Future body.',
            is_published=True,
            published_at=now + timedelta(days=3),
        )

    def test_public_faqs_published_only_and_category_filter(self):
        response = self.client.get(self.faq_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        questions = [item['question'] for item in response.data]
        self.assertIn(self.pub_faq.question, questions)
        self.assertNotIn(self.draft_faq.question, questions)

        # Seeded migration provides all three groups
        categories = {item['category'] for item in response.data}
        self.assertEqual(categories, {'therapists', 'centres', 'partners'})

        centres_resp = self.client.get(self.faq_url, {'category': 'centres'})
        self.assertEqual(centres_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(len(centres_resp.data) >= 1)
        self.assertTrue(all(item['category'] == 'centres' for item in centres_resp.data))

    def test_public_blog_list_published_only_and_detail(self):
        response = self.client.get(self.blog_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [item['slug'] for item in response.data],
            [self.newer_post.slug, self.older_post.slug],
        )

        cat_resp = self.client.get(self.blog_url, {'category': 'Career Advice'})
        self.assertEqual([item['slug'] for item in cat_resp.data], [self.older_post.slug])

        detail_resp = self.client.get(reverse('blog-detail', kwargs={'slug': self.older_post.slug}))
        self.assertEqual(detail_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_resp.data['title'], self.older_post.title)

        draft_detail = self.client.get(reverse('blog-detail', kwargs={'slug': self.draft_post.slug}))
        self.assertEqual(draft_detail.status_code, status.HTTP_404_NOT_FOUND)

        future_detail = self.client.get(reverse('blog-detail', kwargs={'slug': self.future_post.slug}))
        self.assertEqual(future_detail.status_code, status.HTTP_404_NOT_FOUND)

    def test_public_content_writes_disallowed(self):
        res1 = self.client.post(self.faq_url, {'category': 'therapists', 'question': 'Q', 'answer': 'A'}, format='json')
        res2 = self.client.post(self.blog_url, {'title': 'T', 'slug': 't', 'category': 'C', 'summary': 'S', 'content': 'B'}, format='json')
        self.assertEqual(res1.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.assertEqual(res2.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)


class TherapistAuthAPITests(APITestCase):
    def setUp(self):
        self.register_url = reverse('therapist-register')
        self.verify_url = reverse('therapist-verify-otp')
        self.resend_url = reverse('therapist-resend-otp')
        self.login_url = reverse('therapist-login')
        self.logout_url = reverse('therapist-logout')
        self.check_auth_url = reverse('therapist-check-auth')
        self.dashboard_url = reverse('therapist-dashboard-overview')

    def _register_therapist(self, email='slp.therapist@example.com'):
        return self.client.post(
            self.register_url,
            {
                'name': 'Kavya Menon',
                'email': email,
                'phone_number': '+91 9876543210',
                'password': 'password123',
                'confirm_password': 'password123',
                'otp_channel': 'email',
            },
            format='json',
        )

    def test_register_verify_otp_login_and_logout_flow(self):
        reg_resp = self._register_therapist()
        self.assertEqual(reg_resp.status_code, status.HTTP_201_CREATED)
        self.assertTrue(reg_resp.data['success'])
        self.assertFalse(reg_resp.data['user']['is_verified'])

        profile = TherapistProfile.objects.get(user__email='slp.therapist@example.com')
        otp = TherapistOTP.objects.filter(therapist=profile, is_used=False).first()
        self.assertIsNotNone(otp)

        # Unverified therapist cannot log in yet
        unverified_login = self.client.post(
            self.login_url,
            {'email': 'slp.therapist@example.com', 'password': 'password123'},
            format='json',
        )
        self.assertEqual(unverified_login.status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(unverified_login.data['needs_verification'])

        # Invalid OTP rejected
        bad_otp = self.client.post(
            self.verify_url,
            {'email': 'slp.therapist@example.com', 'otp': '000000'},
            format='json',
        )
        self.assertEqual(bad_otp.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid OTP succeeds and returns token
        verify_resp = self.client.post(
            self.verify_url,
            {'email': 'slp.therapist@example.com', 'otp': otp.code},
            format='json',
        )
        self.assertEqual(verify_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(verify_resp.data['success'])
        self.assertTrue(verify_resp.data['user']['is_verified'])
        self.assertIn('token', verify_resp.data)

        # Dashboard and check-auth accessible with token
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + verify_resp.data['token'])
        check_resp = self.client.get(self.check_auth_url)
        self.assertEqual(check_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(check_resp.data['is_verified'])

        dash_resp = self.client.get(self.dashboard_url)
        self.assertEqual(dash_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(dash_resp.data['therapist']['email'], 'slp.therapist@example.com')

        # Logout revokes token
        logout_resp = self.client.post(self.logout_url)
        self.assertEqual(logout_resp.status_code, status.HTTP_200_OK)
        after_logout = self.client.get(self.dashboard_url)
        self.assertEqual(after_logout.status_code, status.HTTP_401_UNAUTHORIZED)

        # Verified login issues new token, invalid password fails
        self.client.credentials()
        bad_login = self.client.post(
            self.login_url,
            {'email': 'slp.therapist@example.com', 'password': 'wrongpassword'},
            format='json',
        )
        self.assertEqual(bad_login.status_code, status.HTTP_400_BAD_REQUEST)

        good_login = self.client.post(
            self.login_url,
            {'email': 'slp.therapist@example.com', 'password': 'password123'},
            format='json',
        )
        self.assertEqual(good_login.status_code, status.HTTP_200_OK)
        self.assertIn('token', good_login.data)

    def test_expired_otp_rejected_and_resend_issues_new_code(self):
        from datetime import timedelta

        self._register_therapist('expired.otp@example.com')
        profile = TherapistProfile.objects.get(user__email='expired.otp@example.com')
        otp = TherapistOTP.objects.filter(therapist=profile, is_used=False).first()
        otp.expires_at = timezone.now() - timedelta(minutes=1)
        otp.save(update_fields=['expires_at'])

        expired_resp = self.client.post(
            self.verify_url,
            {'email': 'expired.otp@example.com', 'otp': otp.code},
            format='json',
        )
        self.assertEqual(expired_resp.status_code, status.HTTP_400_BAD_REQUEST)

        resend_resp = self.client.post(
            self.resend_url,
            {'email': 'expired.otp@example.com', 'channel': 'phone'},
            format='json',
        )
        self.assertEqual(resend_resp.status_code, status.HTTP_200_OK)

        fresh_otp = TherapistOTP.objects.filter(therapist=profile, is_used=False).first()
        self.assertIsNotNone(fresh_otp)
        self.assertEqual(fresh_otp.channel, 'phone')

        verify_resp = self.client.post(
            self.verify_url,
            {'email': 'expired.otp@example.com', 'otp': fresh_otp.code},
            format='json',
        )
        self.assertEqual(verify_resp.status_code, status.HTTP_200_OK)


class TherapistProfileAndUploadAPITests(APITestCase):
    def setUp(self):
        self.profile_url = reverse('therapist-profile-detail')
        self.docs_url = reverse('therapist-documents')

        self.user = User.objects.create_user(
            username='profile.slp@example.com',
            email='profile.slp@example.com',
            password='password123',
            first_name='Meera',
            last_name='Nair',
        )
        self.profile = TherapistProfile.objects.create(
            user=self.user,
            phone_number='+91 9000011111',
            is_verified=True,
            verified_at=timezone.now(),
        )
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)

    def test_profile_get_and_patch_persistence(self):
        get_resp = self.client.get(self.profile_url)
        self.assertEqual(get_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(get_resp.data['email'], 'profile.slp@example.com')

        payload = {
            'first_name': 'Dr. Meera',
            'last_name': 'Nair',
            'phone_number': '+91 9000022222',
            'location': 'Bengaluru, India',
            'bio': 'Pediatric SLP focused on early intervention.',
            'qualifications': 'MASLP, RCI Registered',
            'specialisations': 'Speech Therapy, AAC',
            'experience_years': 6,
            'experience_details': '6 years across school and CDC teams.',
            'license_number': 'RCI-A12345',
            'current_employment': 'BrightSteps CDC',
            'expected_salary': '8 LPA',
            'preferred_location': 'Bengaluru / Hybrid',
            'preferred_job_type': 'full_time',
            'notice_period': '30 days',
        }
        patch_resp = self.client.patch(self.profile_url, payload, format='json')
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data['license_number'], 'RCI-A12345')
        self.assertEqual(patch_resp.data['expected_salary'], '8 LPA')
        self.assertEqual(patch_resp.data['preferred_job_type'], 'full_time')
        self.assertEqual(patch_resp.data['notice_period'], '30 days')

        self.profile.refresh_from_db()
        self.assertEqual(self.profile.qualifications, 'MASLP, RCI Registered')
        self.assertEqual(self.profile.experience_years, 6)

    def test_document_upload_validation_replace_and_delete(self):
        import tempfile
        from django.core.files.uploadedfile import SimpleUploadedFile
        from django.test import override_settings

        with tempfile.TemporaryDirectory() as tmp_dir:
            with override_settings(MEDIA_ROOT=tmp_dir):
                # Reject invalid extension
                bad_resume = SimpleUploadedFile('malware.exe', b'bad', content_type='application/octet-stream')
                bad_resp = self.client.post(
                    self.docs_url,
                    {'doc_type': 'resume', 'file': bad_resume},
                    format='multipart',
                )
                self.assertEqual(bad_resp.status_code, status.HTTP_400_BAD_REQUEST)

                # Reject oversized file (> 5MB)
                big_pdf = SimpleUploadedFile('huge.pdf', b'x' * (5 * 1024 * 1024 + 10), content_type='application/pdf')
                big_resp = self.client.post(
                    self.docs_url,
                    {'doc_type': 'resume', 'file': big_pdf},
                    format='multipart',
                )
                self.assertEqual(big_resp.status_code, status.HTTP_400_BAD_REQUEST)

                # Upload valid photo, resume, and certificate
                photo = SimpleUploadedFile('avatar.png', b'\x89PNG\r\n\x1a\n', content_type='image/png')
                photo_resp = self.client.post(
                    self.docs_url,
                    {'doc_type': 'photo', 'file': photo},
                    format='multipart',
                )
                self.assertEqual(photo_resp.status_code, status.HTTP_200_OK)
                self.assertTrue(photo_resp.data['photo_name'].endswith('.png'))

                resume = SimpleUploadedFile('cv.pdf', b'%PDF-1.4 sample', content_type='application/pdf')
                resume_resp = self.client.post(
                    self.docs_url,
                    {'doc_type': 'resume', 'file': resume},
                    format='multipart',
                )
                self.assertEqual(resume_resp.status_code, status.HTTP_200_OK)
                self.assertTrue(resume_resp.data['resume_name'].endswith('.pdf'))

                cert = SimpleUploadedFile('rci-cert.pdf', b'%PDF-1.4 cert', content_type='application/pdf')
                cert_resp = self.client.post(
                    self.docs_url,
                    {'doc_type': 'certificate', 'title': 'RCI License', 'file': cert},
                    format='multipart',
                )
                self.assertEqual(cert_resp.status_code, status.HTTP_200_OK)
                self.assertEqual(len(cert_resp.data['certificates']), 1)
                cert_id = cert_resp.data['certificates'][0]['id']

                # Replace resume with DOCX
                resume_docx = SimpleUploadedFile('cv-v2.docx', b'PK\x03\x04', content_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document')
                replace_resp = self.client.post(
                    self.docs_url,
                    {'doc_type': 'resume', 'file': resume_docx},
                    format='multipart',
                )
                self.assertEqual(replace_resp.status_code, status.HTTP_200_OK)
                self.assertTrue(replace_resp.data['resume_name'].endswith('.docx'))

                # Delete certificate and resume
                del_cert = self.client.delete(f"{self.docs_url}?doc_type=certificate&id={cert_id}")
                self.assertEqual(del_cert.status_code, status.HTTP_200_OK)
                self.assertEqual(len(del_cert.data['certificates']), 0)

                del_resume = self.client.delete(f"{self.docs_url}?doc_type=resume")
                self.assertEqual(del_resume.status_code, status.HTTP_200_OK)
                self.assertIsNone(del_resume.data['resume_url'])

    def test_unverified_therapist_blocked_from_profile(self):
        self.profile.is_verified = False
        self.profile.save(update_fields=['is_verified'])
        resp = self.client.get(self.profile_url)
        self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)

    def test_profile_completion_percentage_and_admin_verification_status(self):
        import tempfile
        from django.core.files.uploadedfile import SimpleUploadedFile
        from django.test import override_settings

        # Initially only Name & Phone -> 1/12 = 8%
        init_resp = self.client.get(self.profile_url)
        self.assertEqual(init_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(init_resp.data['completion_percentage'], 8)
        self.assertEqual(len(init_resp.data['missing_fields']), 11)
        self.assertEqual(init_resp.data['verification_status'], 'pending')

        # Therapist cannot self-verify
        self.client.patch(self.profile_url, {'verification_status': 'verified'}, format='json')
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.verification_status, 'pending')

        # Fill all profile text/preference fields -> 9/12 = 75%
        full_patch = self.client.patch(
            self.profile_url,
            {
                'location': 'Bengaluru',
                'qualifications': 'MASLP',
                'specialisations': 'Speech Therapy',
                'experience_years': 4,
                'license_number': 'RCI-999',
                'expected_salary': '8 LPA',
                'preferred_location': 'Bengaluru',
                'preferred_job_type': 'full_time',
                'notice_period': '30 days',
            },
            format='json',
        )
        self.assertEqual(full_patch.data['completion_percentage'], 75)
        self.assertEqual(
            full_patch.data['missing_fields'],
            ['Profile Photo', 'Resume', 'Qualification Certificate'],
        )

        # Upload all 3 documents -> 12/12 = 100%, then remove resume -> 11/12 = 92%
        with tempfile.TemporaryDirectory() as tmp_dir:
            with override_settings(MEDIA_ROOT=tmp_dir):
                self.client.post(
                    self.docs_url,
                    {'doc_type': 'photo', 'file': SimpleUploadedFile('p.png', b'png', content_type='image/png')},
                    format='multipart',
                )
                self.client.post(
                    self.docs_url,
                    {'doc_type': 'resume', 'file': SimpleUploadedFile('r.pdf', b'pdf', content_type='application/pdf')},
                    format='multipart',
                )
                complete_resp = self.client.post(
                    self.docs_url,
                    {'doc_type': 'certificate', 'title': 'RCI', 'file': SimpleUploadedFile('c.pdf', b'pdf', content_type='application/pdf')},
                    format='multipart',
                )
                self.assertEqual(complete_resp.data['completion_percentage'], 100)
                self.assertEqual(complete_resp.data['missing_fields'], [])

                removed_resp = self.client.delete(f"{self.docs_url}?doc_type=resume")
                self.assertEqual(removed_resp.data['completion_percentage'], 92)
                self.assertIn('Resume', removed_resp.data['missing_fields'])

        # Admin verifies therapist credentials
        staff = User.objects.create_superuser('staff_verifier', 'staff@example.com', 'staff123')
        staff_token = Token.objects.create(user=staff)
        admin_client = self.client_class()
        admin_client.credentials(HTTP_AUTHORIZATION='Token ' + staff_token.key)

        verify_url = reverse('admin-therapist-verify', kwargs={'pk': self.profile.pk})
        admin_resp = admin_client.patch(
            verify_url,
            {'verification_status': 'verified', 'verification_notes': 'RCI license confirmed.'},
            format='json',
        )
        self.assertEqual(admin_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(admin_resp.data['verification_status'], 'verified')

        therapist_after = self.client.get(self.profile_url)
        self.assertEqual(therapist_after.data['verification_status'], 'verified')
        self.assertEqual(therapist_after.data['verification_notes'], 'RCI license confirmed.')


class TherapistJobSearchSaveApplyAPITests(APITestCase):
    def setUp(self):
        self.saved_jobs_url = reverse('therapist-saved-jobs')
        self.toggle_saved_url = reverse('therapist-saved-jobs-toggle')
        self.applications_url = reverse('therapist-applications')

        self.user = User.objects.create_user(
            username='applicant.slp@example.com',
            email='applicant.slp@example.com',
            password='password123',
            first_name='Aarav',
            last_name='Sharma',
        )
        self.profile = TherapistProfile.objects.create(
            user=self.user,
            phone_number='+91 9888877777',
            qualifications='MASLP',
            specialisations='Speech Therapy',
            is_verified=True,
            verified_at=timezone.now(),
        )
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)

        self.active_vacancy = Vacancy.objects.create(
            title='Pediatric Speech Therapist',
            slug='pediatric-speech-therapist',
            status='active',
            location='Bengaluru',
            employment_type='full_time',
            specialisation='Speech Therapy',
            summary='Work with pediatric clients in a multidisciplinary clinic.',
        )
        self.closed_vacancy = Vacancy.objects.create(
            title='Closed OT Role',
            slug='closed-ot-role',
            status='closed',
            location='Mumbai',
            employment_type='part_time',
            specialisation='Occupational Therapy',
            summary='Closed vacancy.',
        )

    def test_saved_job_toggle_and_list(self):
        # Save active vacancy
        save_resp = self.client.post(
            self.toggle_saved_url,
            {'vacancy_id': str(self.active_vacancy.id)},
            format='json',
        )
        self.assertEqual(save_resp.status_code, status.HTTP_201_CREATED)
        self.assertTrue(save_resp.data['saved'])
        self.assertEqual(SavedJob.objects.count(), 1)

        list_resp = self.client.get(self.saved_jobs_url)
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 1)
        self.assertEqual(list_resp.data[0]['vacancy_detail']['slug'], 'pediatric-speech-therapist')

        # Toggle again removes it
        unsave_resp = self.client.post(
            self.toggle_saved_url,
            {'vacancy_id': str(self.active_vacancy.id)},
            format='json',
        )
        self.assertEqual(unsave_resp.status_code, status.HTTP_200_OK)
        self.assertFalse(unsave_resp.data['saved'])
        self.assertEqual(SavedJob.objects.count(), 0)

        # Cannot save inactive vacancy
        inactive_resp = self.client.post(
            self.toggle_saved_url,
            {'vacancy_id': str(self.closed_vacancy.id)},
            format='json',
        )
        self.assertEqual(inactive_resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_apply_uses_profile_and_resume_and_blocks_duplicates(self):
        import tempfile
        from django.core.files.uploadedfile import SimpleUploadedFile
        from django.test import override_settings

        with tempfile.TemporaryDirectory() as tmp_dir:
            with override_settings(MEDIA_ROOT=tmp_dir):
                self.profile.resume = SimpleUploadedFile(
                    'aarav-cv.pdf',
                    b'%PDF-1.4 resume',
                    content_type='application/pdf',
                )
                self.profile.save(update_fields=['resume'])

                apply_resp = self.client.post(
                    self.applications_url,
                    {
                        'vacancy_id': str(self.active_vacancy.id),
                        'cover_note': '6 years pediatric AAC experience.',
                    },
                    format='json',
                )
                self.assertEqual(apply_resp.status_code, status.HTTP_201_CREATED)
                self.assertEqual(apply_resp.data['applicant_name'], 'Aarav Sharma')
                self.assertEqual(apply_resp.data['applicant_email'], 'applicant.slp@example.com')
                self.assertEqual(apply_resp.data['cover_note'], '6 years pediatric AAC experience.')
                self.assertTrue(apply_resp.data['resume_name'].endswith('.pdf'))
                self.assertEqual(JobApplication.objects.count(), 1)

                # Duplicate application blocked
                dup_resp = self.client.post(
                    self.applications_url,
                    {'vacancy_id': str(self.active_vacancy.id), 'cover_note': 'Trying again'},
                    format='json',
                )
                self.assertEqual(dup_resp.status_code, status.HTTP_400_BAD_REQUEST)
                self.assertIn('already applied', dup_resp.data['detail'].lower())
                self.assertEqual(JobApplication.objects.count(), 1)

                # Inactive vacancy blocked
                closed_resp = self.client.post(
                    self.applications_url,
                    {'vacancy_id': str(self.closed_vacancy.id)},
                    format='json',
                )
                self.assertEqual(closed_resp.status_code, status.HTTP_400_BAD_REQUEST)

                # Applications list returns the submitted application
                list_resp = self.client.get(self.applications_url)
                self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
                self.assertEqual(len(list_resp.data), 1)
                self.assertEqual(list_resp.data[0]['vacancy_detail']['id'], str(self.active_vacancy.id))

    def test_unverified_therapist_blocked_from_saved_jobs_and_applications(self):
        self.profile.is_verified = False
        self.profile.save(update_fields=['is_verified'])

        self.assertEqual(self.client.get(self.saved_jobs_url).status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(
            self.client.post(self.toggle_saved_url, {'vacancy_id': str(self.active_vacancy.id)}, format='json').status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.post(self.applications_url, {'vacancy_id': str(self.active_vacancy.id)}, format='json').status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_application_tracking_payload_exposes_stage_interview_offer_and_joining(self):
        interview_at = timezone.now()
        joining_date = timezone.localdate()
        JobApplication.objects.create(
            therapist=self.profile,
            vacancy=self.active_vacancy,
            status='interview_scheduled',
            interview_scheduled_at=interview_at,
            interview_mode='video',
            interview_location='https://meet.example.com/thera-interview',
            interview_instructions='Join five minutes early with your RCI certificate.',
            offer_status='issued',
            joining_status='confirmed',
            joining_date=joining_date,
        )

        resp = self.client.get(self.applications_url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)

        application = resp.data[0]
        self.assertEqual(application['status'], 'interview_scheduled')
        self.assertEqual(application['status_label'], 'Interview Scheduled')
        self.assertEqual(application['interview_mode'], 'video')
        self.assertEqual(application['interview_mode_label'], 'Video Call')
        self.assertEqual(application['interview_location'], 'https://meet.example.com/thera-interview')
        self.assertEqual(
            application['interview_instructions'],
            'Join five minutes early with your RCI certificate.',
        )
        self.assertIsNotNone(application['interview_scheduled_at'])
        self.assertEqual(application['offer_status'], 'issued')
        self.assertEqual(application['offer_status_label'], 'Issued')
        self.assertEqual(application['joining_status'], 'confirmed')
        self.assertEqual(application['joining_status_label'], 'Confirmed')
        self.assertEqual(application['joining_date'], joining_date.isoformat())

    def test_therapist_only_sees_own_applications(self):
        other_user = User.objects.create_user(
            username='other.slp@example.com',
            email='other.slp@example.com',
            password='password123',
            first_name='Meera',
            last_name='Iyer',
        )
        other_profile = TherapistProfile.objects.create(
            user=other_user,
            phone_number='+91 9888866666',
            qualifications='MASLP',
            specialisations='Speech Therapy',
            is_verified=True,
            verified_at=timezone.now(),
        )
        own_application = JobApplication.objects.create(
            therapist=self.profile,
            vacancy=self.active_vacancy,
        )
        JobApplication.objects.create(
            therapist=other_profile,
            vacancy=self.active_vacancy,
        )

        resp = self.client.get(self.applications_url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(resp.data[0]['id'], str(own_application.id))


class PartnerJobApplicationTrackingAPITests(APITestCase):
    def setUp(self):
        self.list_url = reverse('partner-applications')

        self.partner_user = User.objects.create_user(
            username='recruiter@example.com',
            email='recruiter@example.com',
            password='password123',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.partner_user,
            phone_number='+91 9000000001',
            company_name='Recruiter Partner Ltd',
        )
        PartnerSubscription.objects.create(partner=self.partner, is_active=True, amount=2500.00)
        self.token = Token.objects.create(user=self.partner_user)

        self.other_user = User.objects.create_user(
            username='other.recruiter@example.com',
            email='other.recruiter@example.com',
            password='password123',
        )
        self.other_partner = PartnerProfile.objects.create(
            user=self.other_user,
            phone_number='+91 9000000002',
            company_name='Other Partner Ltd',
        )
        PartnerSubscription.objects.create(partner=self.other_partner, is_active=True, amount=2500.00)

        self.inactive_user = User.objects.create_user(
            username='inactive.recruiter@example.com',
            email='inactive.recruiter@example.com',
            password='password123',
        )
        self.inactive_partner = PartnerProfile.objects.create(
            user=self.inactive_user,
            phone_number='+91 9000000003',
            company_name='Inactive Partner Ltd',
        )
        self.inactive_token = Token.objects.create(user=self.inactive_user)

        self.therapist_user = User.objects.create_user(
            username='partner.api.slp@example.com',
            email='partner.api.slp@example.com',
            password='password123',
            first_name='Nisha',
            last_name='Rao',
        )
        self.therapist = TherapistProfile.objects.create(
            user=self.therapist_user,
            phone_number='+91 9000000004',
            qualifications='MASLP',
            specialisations='Speech Therapy',
            is_verified=True,
            verified_at=timezone.now(),
        )

        self.vacancy = Vacancy.objects.create(
            partner=self.partner,
            title='Owned Speech Therapist Role',
            slug='owned-speech-therapist-role',
            status='active',
            location='Bengaluru',
            employment_type='full_time',
            specialisation='Speech Therapy',
            summary='Owned vacancy.',
        )
        self.other_vacancy = Vacancy.objects.create(
            partner=self.other_partner,
            title='Other Partner Role',
            slug='other-partner-role',
            status='active',
            location='Mumbai',
            employment_type='part_time',
            specialisation='Occupational Therapy',
            summary='Other partner vacancy.',
        )
        self.application = JobApplication.objects.create(
            therapist=self.therapist,
            vacancy=self.vacancy,
        )
        self.other_application = JobApplication.objects.create(
            therapist=self.therapist,
            vacancy=self.other_vacancy,
        )

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)

    def test_partner_lists_only_applications_for_owned_vacancies(self):
        resp = self.client.get(self.list_url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(resp.data[0]['id'], str(self.application.id))

    def test_partner_updates_stage_interview_offer_and_joining(self):
        detail_url = reverse('partner-application-detail', kwargs={'pk': self.application.pk})
        interview_at = timezone.now()

        resp = self.client.patch(
            detail_url,
            {
                'status': 'offer_issued',
                'interview_scheduled_at': interview_at.isoformat(),
                'interview_mode': 'in_person',
                'interview_location': 'TheraLink Partner Centre, Bengaluru',
                'interview_instructions': 'Bring original RCI certificate.',
                'offer_status': 'issued',
                'joining_status': 'confirmed',
                'joining_date': '2027-01-15',
            },
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data['status'], 'offer_issued')
        self.assertEqual(resp.data['status_label'], 'Offer Issued')
        self.assertEqual(resp.data['interview_mode_label'], 'In Person')
        self.assertEqual(resp.data['offer_status_label'], 'Issued')
        self.assertEqual(resp.data['joining_status_label'], 'Confirmed')

        self.application.refresh_from_db()
        self.assertEqual(self.application.status, 'offer_issued')
        self.assertEqual(self.application.interview_location, 'TheraLink Partner Centre, Bengaluru')
        self.assertEqual(self.application.joining_date.isoformat(), '2027-01-15')

    def test_partner_cannot_access_another_partners_application(self):
        detail_url = reverse('partner-application-detail', kwargs={'pk': self.other_application.pk})

        self.assertEqual(self.client.get(detail_url).status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(
            self.client.patch(detail_url, {'status': 'shortlisted'}, format='json').status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_inactive_partner_blocked(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.inactive_token.key)
        self.assertEqual(self.client.get(self.list_url).status_code, status.HTTP_403_FORBIDDEN)

    def test_invalid_application_stage_rejected(self):
        detail_url = reverse('partner-application-detail', kwargs={'pk': self.application.pk})
        resp = self.client.patch(detail_url, {'status': 'unknown_stage'}, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('status', resp.data)


class TherapistJobAlertsAndSettingsAPITests(APITestCase):
    def setUp(self):
        from django.contrib.auth.models import User
        from rest_framework.authtoken.models import Token
        from .models import TherapistProfile

        self.user = User.objects.create_user(
            username='alerts-therapist@example.com',
            email='alerts-therapist@example.com',
            password='OldPassword123',
            first_name='Ananya',
            last_name='Rao',
        )
        self.profile = TherapistProfile.objects.create(
            user=self.user,
            phone_number='+91 9888877777',
            is_verified=True,
            verification_status='verified',
        )
        self.token = Token.objects.create(user=self.user)

        self.unverified_user = User.objects.create_user(
            username='unverified-alerts@example.com',
            email='unverified-alerts@example.com',
            password='Password123',
        )
        TherapistProfile.objects.create(
            user=self.unverified_user,
            phone_number='+91 9777766666',
            is_verified=False,
            verification_status='unverified',
        )
        self.unverified_token = Token.objects.create(user=self.unverified_user)

        self.matching_vacancy = Vacancy.objects.create(
            title='Pediatric Speech Therapist',
            slug='pediatric-speech-therapist-96',
            status='active',
            location='Bengaluru',
            employment_type='full_time',
            specialisation='Speech Therapy',
            summary='Clinical speech therapy role.',
        )
        self.non_matching_vacancy = Vacancy.objects.create(
            title='Senior Occupational Therapist',
            slug='senior-ot-96',
            status='active',
            location='Mumbai',
            employment_type='part_time',
            specialisation='Occupational Therapy',
            summary='Part time OT role.',
        )
        self.draft_vacancy = Vacancy.objects.create(
            title='Draft Speech Therapist',
            slug='draft-speech-96',
            status='draft',
            location='Bengaluru',
            employment_type='full_time',
            specialisation='Speech Therapy',
            summary='Draft role.',
        )

        self.alerts_url = reverse('therapist-job-alerts')
        self.password_url = reverse('therapist-change-password')

    def test_job_alert_preferences_persist_and_match_active_vacancies(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)

        initial_resp = self.client.get(self.alerts_url)
        self.assertEqual(initial_resp.status_code, status.HTTP_200_OK)
        self.assertFalse(initial_resp.data['is_enabled'])
        self.assertEqual(initial_resp.data['matching_vacancies'], [])

        invalid_resp = self.client.patch(
            self.alerts_url,
            {'preferred_job_types': ['invalid_type']},
            format='json',
        )
        self.assertEqual(invalid_resp.status_code, status.HTTP_400_BAD_REQUEST)

        update_resp = self.client.patch(
            self.alerts_url,
            {
                'is_enabled': True,
                'preferred_roles': ['Speech Therapy', 'speech therapy'],
                'preferred_locations': ['Bengaluru'],
                'preferred_job_types': ['full_time'],
                'email_alerts': True,
                'whatsapp_alerts': True,
            },
            format='json',
        )
        self.assertEqual(update_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(update_resp.data['is_enabled'])
        self.assertEqual(update_resp.data['preferred_roles'], ['Speech Therapy'])
        self.assertEqual(update_resp.data['preferred_locations'], ['Bengaluru'])
        self.assertEqual(update_resp.data['preferred_job_types'], ['full_time'])
        self.assertTrue(update_resp.data['email_alerts'])
        self.assertTrue(update_resp.data['whatsapp_alerts'])

        matched_ids = [v['id'] for v in update_resp.data['matching_vacancies']]
        self.assertEqual(matched_ids, [str(self.matching_vacancy.id)])

    def test_password_change_validation_and_success(self):
        from django.contrib.auth import authenticate

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)

        wrong_current = self.client.post(
            self.password_url,
            {
                'current_password': 'WrongPassword',
                'new_password': 'NewPassword123',
                'confirm_password': 'NewPassword123',
            },
            format='json',
        )
        self.assertEqual(wrong_current.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('current_password', wrong_current.data)

        mismatch = self.client.post(
            self.password_url,
            {
                'current_password': 'OldPassword123',
                'new_password': 'NewPassword123',
                'confirm_password': 'DifferentPassword123',
            },
            format='json',
        )
        self.assertEqual(mismatch.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('confirm_password', mismatch.data)

        too_short = self.client.post(
            self.password_url,
            {
                'current_password': 'OldPassword123',
                'new_password': '123',
                'confirm_password': '123',
            },
            format='json',
        )
        self.assertEqual(too_short.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('new_password', too_short.data)

        ok_resp = self.client.post(
            self.password_url,
            {
                'current_password': 'OldPassword123',
                'new_password': 'NewPassword123',
                'confirm_password': 'NewPassword123',
            },
            format='json',
        )
        self.assertEqual(ok_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(ok_resp.data['success'])
        self.assertIsNotNone(authenticate(username='alerts-therapist@example.com', password='NewPassword123'))
        self.assertIsNone(authenticate(username='alerts-therapist@example.com', password='OldPassword123'))

    def test_unverified_therapist_blocked_from_alerts_and_settings(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.unverified_token.key)
        self.assertEqual(self.client.get(self.alerts_url).status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(
            self.client.post(
                self.password_url,
                {'current_password': 'Password123', 'new_password': 'NewPassword123'},
                format='json',
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )


class CentrePortalStory101Tests(APITestCase):
    def setUp(self):
        from django.contrib.auth.models import User
        from rest_framework.authtoken.models import Token

        self.admin_user = User.objects.create_superuser(
            username='admin-centre@example.com',
            email='admin-centre@example.com',
            password='AdminPassword123',
        )
        self.admin_token = Token.objects.create(user=self.admin_user)
        self.register_url = reverse('centre-register')
        self.login_url = reverse('centre-login')
        self.profile_url = reverse('centre-profile-detail')
        self.check_auth_url = reverse('centre-check-auth')
        self.admin_list_url = reverse('admin-centre-list')

    def test_centre_register_login_profile_logo_and_admin_verification(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        reg_resp = self.client.post(
            self.register_url,
            {
                'centre_name': 'BrightSteps Child Development Centre',
                'contact_person': 'Dr. Kavya Menon',
                'email': 'centre@brightsteps.in',
                'phone_number': '+91 9845011223',
                'location': 'Bengaluru',
                'password': 'CentrePassword123',
                'confirm_password': 'CentrePassword123',
            },
            format='json',
        )
        self.assertEqual(reg_resp.status_code, status.HTTP_201_CREATED)
        self.assertTrue(reg_resp.data['success'])
        self.assertEqual(reg_resp.data['centre']['verification_status'], 'pending')
        self.assertFalse(reg_resp.data['centre']['is_verified'])
        centre_id = reg_resp.data['centre']['centre_id']

        login_resp = self.client.post(
            self.login_url,
            {'email': 'centre@brightsteps.in', 'password': 'CentrePassword123'},
            format='json',
        )
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['token']

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token)
        logo = SimpleUploadedFile('logo.png', b'\x89PNG\r\n\x1a\nfake', content_type='image/png')
        patch_resp = self.client.patch(
            self.profile_url,
            {
                'address': '42 Indiranagar 100ft Rd, Bengaluru',
                'specialties': 'Speech Therapy, Occupational Therapy',
                'description': 'Multidisciplinary pediatric therapy centre.',
                'logo': logo,
            },
            format='multipart',
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data['address'], '42 Indiranagar 100ft Rd, Bengaluru')
        self.assertTrue(patch_resp.data['logo_name'].startswith('logo'))
        self.assertTrue(patch_resp.data['logo_name'].endswith('.png'))
        self.assertIsNotNone(patch_resp.data['logo_url'])

        # Clean up uploaded test logo file
        from .models import CentreProfile
        centre_obj = CentreProfile.objects.get(pk=centre_id)
        if centre_obj.logo:
            centre_obj.logo.delete(save=False)

        # Admin verifies the centre
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.admin_token.key)
        list_resp = self.client.get(self.admin_list_url)
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 1)

        verify_url = reverse('admin-centre-verify', kwargs={'pk': centre_id})
        verify_resp = self.client.patch(
            verify_url,
            {'verification_status': 'verified', 'verification_notes': 'Documents verified.'},
            format='json',
        )
        self.assertEqual(verify_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(verify_resp.data['is_verified'])
        self.assertEqual(verify_resp.data['verification_status'], 'verified')

        # Centre check-auth now reflects verified state
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token)
        check_resp = self.client.get(self.check_auth_url)
        self.assertEqual(check_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(check_resp.data['is_verified'])


class CentrePortalStory102Tests(APITestCase):
    def setUp(self):
        self.register_url = reverse('centre-register')
        self.vacancies_url = reverse('centre-vacancy-list')
        self.public_vacancies_url = reverse('vacancy-list')

        self.centre_a_token = self._create_centre('centre-a@thera.in', 'Centre A', verified=True)
        self.centre_b_token = self._create_centre('centre-b@thera.in', 'Centre B', verified=True)
        self.unverified_token = self._create_centre('pending@thera.in', 'Pending Centre', verified=False)

    def _create_centre(self, email, name, verified=False):
        resp = self.client.post(
            self.register_url,
            {
                'centre_name': name,
                'contact_person': 'Director',
                'email': email,
                'phone_number': '+91 9800011122',
                'location': 'Bengaluru',
                'password': 'Password@123',
                'confirm_password': 'Password@123',
            },
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        if verified:
            centre = CentreProfile.objects.get(user__username=email)
            centre.verification_status = 'verified'
            centre.is_verified = True
            centre.save()
        return resp.data['token']

    def test_unverified_centre_cannot_manage_vacancies(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.unverified_token)
        list_resp = self.client.get(self.vacancies_url)
        self.assertEqual(list_resp.status_code, status.HTTP_403_FORBIDDEN)

        create_resp = self.client.post(
            self.vacancies_url,
            {'title': 'Blocked Role', 'summary': 'Should fail', 'status': 'active'},
            format='json',
        )
        self.assertEqual(create_resp.status_code, status.HTTP_403_FORBIDDEN)

    def test_verified_centre_crud_and_public_visibility(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_a_token)
        create_resp = self.client.post(
            self.vacancies_url,
            {
                'title': 'Paediatric Speech Therapist',
                'status': 'active',
                'location': 'Bengaluru',
                'employment_type': 'full_time',
                'specialisation': 'Speech Therapy',
                'salary_range': '₹45,000 - ₹65,000 / month',
                'experience_required': '2+ years',
                'summary': 'Lead early intervention speech therapy sessions.',
                'requirements': 'BASLP/MASLP with RCI registration.',
            },
            format='json',
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        vacancy_id = create_resp.data['id']
        self.assertEqual(create_resp.data['salary_range'], '₹45,000 - ₹65,000 / month')
        self.assertEqual(create_resp.data['experience_required'], '2+ years')

        # Active vacancy is visible in public /api/v1/vacancies/
        self.client.credentials()
        public_resp = self.client.get(self.public_vacancies_url)
        self.assertEqual(public_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(any(v['id'] == vacancy_id for v in public_resp.data))

        # Edit and close vacancy
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_a_token)
        detail_url = reverse('centre-vacancy-detail', kwargs={'pk': vacancy_id})
        patch_resp = self.client.patch(
            detail_url,
            {'title': 'Senior Speech Therapist', 'status': 'closed'},
            format='json',
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data['title'], 'Senior Speech Therapist')
        self.assertEqual(patch_resp.data['status'], 'closed')

        # Closed vacancy immediately disappears from public listings
        self.client.credentials()
        public_after_close = self.client.get(self.public_vacancies_url)
        self.assertFalse(any(v['id'] == vacancy_id for v in public_after_close.data))

        # Delete vacancy
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_a_token)
        del_resp = self.client.delete(detail_url)
        self.assertEqual(del_resp.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Vacancy.objects.filter(pk=vacancy_id).exists())

    def test_centre_cannot_access_or_edit_other_centre_vacancy(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_a_token)
        create_resp = self.client.post(
            self.vacancies_url,
            {'title': 'Centre A Only Role', 'summary': 'Private to Centre A', 'status': 'active'},
            format='json',
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        vacancy_id = create_resp.data['id']
        detail_url = reverse('centre-vacancy-detail', kwargs={'pk': vacancy_id})

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_b_token)
        self.assertEqual(self.client.get(self.vacancies_url).data, [])
        self.assertEqual(self.client.get(detail_url).status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(
            self.client.patch(detail_url, {'title': 'Hacked'}, format='json').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(self.client.delete(detail_url).status_code, status.HTTP_404_NOT_FOUND)
        self.assertTrue(Vacancy.objects.filter(pk=vacancy_id).exists())


class CentrePortalStory103Tests(APITestCase):
    def setUp(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        self.register_url = reverse('centre-register')
        self.therapists_url = reverse('centre-therapist-list')

        self.verified_centre_token = self._create_centre('verified-c@thera.in', 'Verified CDC', verified=True)
        self.other_centre_token = self._create_centre('other-c@thera.in', 'Other CDC', verified=True)
        self.unverified_centre_token = self._create_centre('unverified-c@thera.in', 'Pending CDC', verified=False)

        self.verified_centre = CentreProfile.objects.get(user__username='verified-c@thera.in')

        self.therapist_consented = self._create_therapist(
            email='speech@thera.in',
            first_name='Asha',
            last_name='Nair',
            location='Bengaluru',
            specialisations='Speech Therapy, Early Intervention',
            experience_years=4,
            preferred_job_type='full_time',
            is_verified=True,
            share_resume=True,
            resume_file=SimpleUploadedFile('asha-resume.pdf', b'%PDF-1.4 consented', content_type='application/pdf'),
        )
        self.therapist_locked = self._create_therapist(
            email='ot@thera.in',
            first_name='Meera',
            last_name='Iyer',
            location='Chennai',
            specialisations='Occupational Therapy',
            experience_years=2,
            preferred_job_type='part_time',
            is_verified=True,
            share_resume=False,
            resume_file=SimpleUploadedFile('meera-resume.pdf', b'%PDF-1.4 locked', content_type='application/pdf'),
        )
        self.therapist_unverified = self._create_therapist(
            email='pending-t@thera.in',
            first_name='Pending',
            last_name='Therapist',
            location='Bengaluru',
            specialisations='Speech Therapy',
            experience_years=5,
            preferred_job_type='full_time',
            is_verified=False,
            share_resume=True,
        )

    def _create_centre(self, email, name, verified=False):
        resp = self.client.post(
            self.register_url,
            {
                'centre_name': name,
                'contact_person': 'Director',
                'email': email,
                'phone_number': '+91 9800011122',
                'location': 'Bengaluru',
                'password': 'Password@123',
                'confirm_password': 'Password@123',
            },
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        if verified:
            centre = CentreProfile.objects.get(user__username=email)
            centre.verification_status = 'verified'
            centre.is_verified = True
            centre.save()
        return resp.data['token']

    def _create_therapist(
        self,
        email,
        first_name,
        last_name,
        location,
        specialisations,
        experience_years,
        preferred_job_type,
        is_verified,
        share_resume,
        resume_file=None,
    ):
        user = User.objects.create_user(
            username=email,
            email=email,
            password='Password@123',
            first_name=first_name,
            last_name=last_name,
        )
        return TherapistProfile.objects.create(
            user=user,
            phone_number='+91 9900011223',
            location=location,
            specialisations=specialisations,
            qualifications='MASLP',
            experience_years=experience_years,
            preferred_job_type=preferred_job_type,
            is_verified=is_verified,
            verification_status='verified' if is_verified else 'pending',
            share_resume_with_centres=share_resume,
            resume=resume_file,
        )

    def test_unverified_centre_blocked_from_therapist_search_and_resume(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.unverified_centre_token)
        self.assertEqual(self.client.get(self.therapists_url).status_code, status.HTTP_403_FORBIDDEN)
        resume_url = reverse('centre-therapist-resume', kwargs={'pk': self.therapist_consented.id})
        self.assertEqual(self.client.get(resume_url).status_code, status.HTTP_403_FORBIDDEN)

    def test_verified_centre_filters_and_shortlists_therapists(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.verified_centre_token)
        resp = self.client.get(
            self.therapists_url,
            {'specialisation': 'Speech', 'location': 'Bengaluru', 'experience_years': '3', 'preferred_job_type': 'full_time'},
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(resp.data[0]['id'], self.therapist_consented.id)
        self.assertTrue(resp.data[0]['resume_authorised'])

        # Shortlist toggle
        shortlist_url = reverse('centre-therapist-shortlist', kwargs={'pk': self.therapist_consented.id})
        toggle_on = self.client.post(shortlist_url)
        self.assertEqual(toggle_on.status_code, status.HTTP_201_CREATED)
        self.assertTrue(toggle_on.data['shortlisted'])

        shortlisted_resp = self.client.get(self.therapists_url, {'shortlisted': 'true'})
        self.assertEqual(len(shortlisted_resp.data), 1)

        toggle_off = self.client.post(shortlist_url)
        self.assertEqual(toggle_off.status_code, status.HTTP_200_OK)
        self.assertFalse(toggle_off.data['shortlisted'])

    def test_resume_download_requires_consent_or_application(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.verified_centre_token)

        # Consented therapist -> 200 OK
        consented_url = reverse('centre-therapist-resume', kwargs={'pk': self.therapist_consented.id})
        ok_resp = self.client.get(consented_url)
        self.assertEqual(ok_resp.status_code, status.HTTP_200_OK)

        # Locked therapist without application -> 403 Forbidden
        locked_url = reverse('centre-therapist-resume', kwargs={'pk': self.therapist_locked.id})
        denied_resp = self.client.get(locked_url)
        self.assertEqual(denied_resp.status_code, status.HTTP_403_FORBIDDEN)

        # Once locked therapist applies to verified_centre's vacancy, verified_centre can download
        vacancy = Vacancy.objects.create(
            centre=self.verified_centre,
            title='OT Role',
            slug='ot-role-103',
            status='active',
            summary='OT summary',
        )
        JobApplication.objects.create(therapist=self.therapist_locked, vacancy=vacancy)

        allowed_resp = self.client.get(locked_url)
        self.assertEqual(allowed_resp.status_code, status.HTTP_200_OK)

        # Other centre still cannot download locked therapist's resume -> 403 Forbidden
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.other_centre_token)
        other_denied = self.client.get(locked_url)
        self.assertEqual(other_denied.status_code, status.HTTP_403_FORBIDDEN)


class CentrePortalStory104Tests(APITestCase):
    def setUp(self):
        self.centre_user = User.objects.create_user(
            username='centre104@example.com', email='centre104@example.com', password='Password@123'
        )
        self.centre = CentreProfile.objects.create(
            user=self.centre_user,
            centre_name='Bloom CDC 104',
            phone_number='+91 9876543210',
            location='Bengaluru',
            verification_status='verified',
            is_verified=True,
        )
        self.centre_token = Token.objects.create(user=self.centre_user).key

        self.other_user = User.objects.create_user(
            username='other104@example.com', email='other104@example.com', password='Password@123'
        )
        self.other_centre = CentreProfile.objects.create(
            user=self.other_user,
            centre_name='Other CDC 104',
            phone_number='+91 9876500000',
            location='Mumbai',
            verification_status='verified',
            is_verified=True,
        )
        self.other_token = Token.objects.create(user=self.other_user).key

        self.vacancy = Vacancy.objects.create(
            centre=self.centre,
            title='Pediatric Speech Therapist',
            slug='pediatric-speech-104',
            status='active',
            summary='Pediatric speech therapy role.',
        )

        self.applicant_user = User.objects.create_user(
            username='applicant104@example.com',
            email='applicant104@example.com',
            password='Password@123',
            first_name='Asha',
            last_name='Menon',
        )
        self.applicant = TherapistProfile.objects.create(
            user=self.applicant_user,
            phone_number='+91 9911223344',
            location='Bengaluru',
            specialisations='Speech Therapy',
            qualifications='MASLP',
            experience_years=4,
            is_verified=True,
            verification_status='verified',
        )
        self.application = JobApplication.objects.create(
            therapist=self.applicant,
            vacancy=self.vacancy,
            cover_note='Experienced in pediatric speech therapy.',
        )

        self.searched_user = User.objects.create_user(
            username='searched104@example.com',
            email='searched104@example.com',
            password='Password@123',
            first_name='Rohan',
            last_name='Das',
        )
        self.searched_therapist = TherapistProfile.objects.create(
            user=self.searched_user,
            phone_number='+91 9922334455',
            location='Bengaluru',
            specialisations='Occupational Therapy',
            qualifications='MOT',
            experience_years=5,
            is_verified=True,
            verification_status='verified',
        )

    def test_shortlist_schedule_interview_and_feedback_flow(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_token)

        # 1. List all applicants for vacancy
        apps_url = reverse('centre-vacancy-applications', kwargs={'vacancy_id': self.vacancy.id})
        list_resp = self.client.get(apps_url)
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 1)
        self.assertEqual(list_resp.data[0]['status'], 'submitted')

        # 2. Shortlist applicant
        shortlist_app_url = reverse('centre-application-shortlist', kwargs={'application_id': self.application.id})
        shortlist_resp = self.client.post(shortlist_app_url)
        self.assertEqual(shortlist_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(shortlist_resp.data['status'], 'shortlisted')

        # 3. Shortlist searched therapist directly to this vacancy
        shortlist_therapist_url = reverse('centre-vacancy-shortlist-therapist', kwargs={'vacancy_id': self.vacancy.id})
        therapist_shortlist_resp = self.client.post(
            shortlist_therapist_url, {'therapist_id': self.searched_therapist.id}, format='json'
        )
        self.assertEqual(therapist_shortlist_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(therapist_shortlist_resp.data['status'], 'shortlisted')

        # Shortlisted tab returns both
        shortlisted_tab = self.client.get(apps_url, {'tab': 'shortlisted'})
        self.assertEqual(shortlisted_tab.status_code, status.HTTP_200_OK)
        self.assertEqual(len(shortlisted_tab.data), 2)

        # 4. Schedule interview for applicant + verify email notification
        schedule_url = reverse('centre-schedule-interview', kwargs={'application_id': self.application.id})
        with patch('django.core.mail.send_mail') as mock_send_mail:
            sched_resp = self.client.post(
                schedule_url,
                {
                    'scheduled_at': '2026-12-28T10:30:00Z',
                    'mode': 'video',
                    'location_or_link': 'https://meet.google.com/abc-defg-hij',
                    'instructions': 'Please keep your RCI certificate handy.',
                },
                format='json',
            )
        self.assertEqual(sched_resp.status_code, status.HTTP_201_CREATED)
        mock_send_mail.assert_called_once()
        interview_id = sched_resp.data['interview']['id']
        self.assertEqual(sched_resp.data['application']['status'], 'interview_scheduled')
        self.assertEqual(sched_resp.data['application']['interview_mode'], 'video')

        # 5. Submit interview feedback
        feedback_url = reverse('centre-interview-feedback', kwargs={'pk': interview_id})
        fb_resp = self.client.patch(
            feedback_url,
            {
                'feedback': 'Strong clinical rapport and clear communication.',
                'rating': 5,
                'outcome': 'recommended',
            },
            format='json',
        )
        self.assertEqual(fb_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(fb_resp.data['rating'], 5)
        self.assertEqual(fb_resp.data['outcome'], 'recommended')
        self.assertIsNotNone(fb_resp.data['feedback_submitted_at'])

        # Confirm feedback is visible on the application timeline
        updated_list = self.client.get(apps_url, {'tab': 'shortlisted'})
        app_row = next(item for item in updated_list.data if item['id'] == str(self.application.id))
        self.assertEqual(len(app_row['interviews']), 1)
        self.assertEqual(app_row['interviews'][0]['outcome'], 'recommended')

        # 6. Cross-centre isolation check
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.other_token)
        self.assertEqual(self.client.get(apps_url).status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(self.client.post(shortlist_app_url).status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(
            self.client.patch(
                feedback_url, {'feedback': 'No access', 'outcome': 'hold'}, format='json'
            ).status_code,
            status.HTTP_404_NOT_FOUND,
        )


class CentreSelectionOfferHistoryTests(APITestCase):
    def setUp(self):
        self.centre_user = User.objects.create_user(
            username='centre105@example.com',
            email='centre105@example.com',
            password='Password@123',
        )
        self.centre = CentreProfile.objects.create(
            user=self.centre_user,
            centre_name='Bloom CDC',
            contact_person='Meera Nair',
            phone_number='+91 9800112233',
            location='Chennai',
            is_verified=True,
            verification_status='verified',
        )
        self.centre_token = Token.objects.create(user=self.centre_user).key

        self.other_user = User.objects.create_user(
            username='other105@example.com',
            email='other105@example.com',
            password='Password@123',
        )
        self.other_centre = CentreProfile.objects.create(
            user=self.other_user,
            centre_name='Other CDC',
            contact_person='Kiran',
            phone_number='+91 9811223344',
            location='Pune',
            is_verified=True,
            verification_status='verified',
        )
        self.other_token = Token.objects.create(user=self.other_user).key

        self.vacancy = Vacancy.objects.create(
            centre=self.centre,
            title='Pediatric Occupational Therapist',
            slug='pediatric-ot-105',
            status='active',
            location='Chennai',
            employment_type='full_time',
            summary='Full-time OT role.',
        )

        self.t1_user = User.objects.create_user(
            username='therapist105a@example.com',
            email='therapist105a@example.com',
            password='Password@123',
            first_name='Asha',
            last_name='Menon',
        )
        self.t1 = TherapistProfile.objects.create(
            user=self.t1_user,
            phone_number='+91 9900011122',
            location='Chennai',
            specialisations='Occupational Therapy',
            qualifications='MOT',
            experience_years=4,
            is_verified=True,
            verification_status='verified',
        )
        self.app1 = JobApplication.objects.create(
            therapist=self.t1,
            vacancy=self.vacancy,
            status='interview_scheduled',
        )

        self.t2_user = User.objects.create_user(
            username='therapist105b@example.com',
            email='therapist105b@example.com',
            password='Password@123',
            first_name='Vikram',
            last_name='Rao',
        )
        self.t2 = TherapistProfile.objects.create(
            user=self.t2_user,
            phone_number='+91 9900011133',
            location='Chennai',
            specialisations='Occupational Therapy',
            qualifications='BOT',
            experience_years=2,
            is_verified=True,
            verification_status='verified',
        )
        self.app2 = JobApplication.objects.create(
            therapist=self.t2,
            vacancy=self.vacancy,
            status='shortlisted',
        )

    def test_selection_offer_transitions_tracking_and_history(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_token)

        # 1. Mark app1 as Selected
        select_url = reverse('centre-application-select', kwargs={'application_id': self.app1.id})
        sel_resp = self.client.post(select_url, {'selected': True}, format='json')
        self.assertEqual(sel_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(sel_resp.data['status'], 'selected')

        # 2. Issue Offer for app1
        offer_url = reverse('centre-application-offer', kwargs={'application_id': self.app1.id})
        issue_resp = self.client.post(
            offer_url,
            {
                'offer_role': 'Senior Pediatric OT',
                'offer_compensation': 'INR 6.5 LPA',
                'joining_date': '2027-01-15',
                'offer_notes': 'Includes relocation allowance.',
            },
            format='json',
        )
        self.assertEqual(issue_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(issue_resp.data['status'], 'offer_issued')
        self.assertEqual(issue_resp.data['offer_status'], 'issued')
        self.assertEqual(issue_resp.data['offer_role'], 'Senior Pediatric OT')
        self.assertEqual(issue_resp.data['offer_compensation'], 'INR 6.5 LPA')

        # 3. Cannot mark joined before offer is accepted
        invalid_join = self.client.patch(offer_url, {'joining_status': 'joined'}, format='json')
        self.assertEqual(invalid_join.status_code, status.HTTP_400_BAD_REQUEST)

        # 4. Accept offer -> auto-confirms joining_status
        accept_resp = self.client.patch(offer_url, {'offer_status': 'accepted'}, format='json')
        self.assertEqual(accept_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(accept_resp.data['offer_status'], 'accepted')
        self.assertEqual(accept_resp.data['joining_status'], 'confirmed')

        # 5. Mark Joined
        joined_resp = self.client.patch(offer_url, {'joining_status': 'joined'}, format='json')
        self.assertEqual(joined_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(joined_resp.data['status'], 'joined')
        self.assertEqual(joined_resp.data['joining_status'], 'joined')

        # 6. Issue offer to app2 and mark Declined
        offer2_url = reverse('centre-application-offer', kwargs={'application_id': self.app2.id})
        self.client.post(
            offer2_url,
            {'offer_compensation': 'INR 5.2 LPA'},
            format='json',
        )
        decline_resp = self.client.patch(offer2_url, {'offer_status': 'declined'}, format='json')
        self.assertEqual(decline_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(decline_resp.data['offer_status'], 'declined')
        self.assertEqual(decline_resp.data['status'], 'not_selected')

        # 7. Recruitment Tracking reflects stage counts
        tracking_url = reverse('centre-recruitment-tracking')
        tracking_resp = self.client.get(tracking_url)
        self.assertEqual(tracking_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(tracking_resp.data['totals']['joined'], 1)
        self.assertEqual(tracking_resp.data['totals']['offer_accepted'], 1)
        self.assertEqual(tracking_resp.data['totals']['offer_declined'], 1)
        self.assertEqual(tracking_resp.data['totals']['total_applicants'], 2)

        # 8. Close vacancy and check Recruitment History
        self.vacancy.status = 'closed'
        self.vacancy.save(update_fields=['status'])
        history_url = reverse('centre-recruitment-history')
        history_resp = self.client.get(history_url)
        self.assertEqual(history_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(history_resp.data), 1)
        row = history_resp.data[0]
        self.assertEqual(row['title'], 'Pediatric Occupational Therapist')
        self.assertEqual(row['shortlisted_count'], 1)
        self.assertEqual(row['offered_count'], 2)
        self.assertEqual(row['hired_count'], 1)
        self.assertEqual(row['hired_candidates'][0]['therapist_name'], 'Asha Menon')
        self.assertEqual(row['hired_candidates'][0]['offer_compensation'], 'INR 6.5 LPA')

        # 9. Cross-centre isolation
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.other_token)
        self.assertEqual(
            self.client.post(select_url, {'selected': True}, format='json').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.patch(offer_url, {'offer_status': 'declined'}, format='json').status_code,
            status.HTTP_404_NOT_FOUND,
        )


class CentreBillingAndRequestsTests(APITestCase):
    def setUp(self):
        self.centre_user = User.objects.create_user(
            username='centre106@example.com',
            email='centre106@example.com',
            password='Password@123',
        )
        self.centre = CentreProfile.objects.create(
            user=self.centre_user,
            centre_name='Rainbow CDC',
            contact_person='Priya Nair',
            phone_number='+91 9845011223',
            location='Kochi',
            is_verified=True,
            verification_status='verified',
        )
        self.centre_token = Token.objects.create(user=self.centre_user).key

        self.other_user = User.objects.create_user(
            username='other106@example.com',
            email='other106@example.com',
            password='Password@123',
        )
        self.other_centre = CentreProfile.objects.create(
            user=self.other_user,
            centre_name='Other CDC 106',
            contact_person='Sam',
            phone_number='+91 9845099887',
            location='Pune',
            is_verified=True,
            verification_status='verified',
        )
        self.other_token = Token.objects.create(user=self.other_user).key

        self.admin_user = User.objects.create_superuser(
            username='admin106@example.com',
            email='admin106@example.com',
            password='AdminPassword@123',
        )
        self.admin_token = Token.objects.create(user=self.admin_user).key

    @patch('Thera_App.payments.razorpay.Client')
    def test_billing_renewal_invoice_and_recruitment_requests(self, mock_razorpay_client):
        from datetime import timedelta
        from django.utils import timezone
        from .models import CentreSubscription

        mock_razorpay_client.return_value.order.create.return_value = {'id': 'order_rzp_106'}
        mock_razorpay_client.return_value.utility.verify_payment_signature.return_value = True

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_token)

        # 1. Billing overview before activation
        billing_url = reverse('centre-billing-overview')
        init_resp = self.client.get(billing_url)
        self.assertEqual(init_resp.status_code, status.HTTP_200_OK)
        self.assertFalse(init_resp.data['subscription']['is_active'])
        self.assertEqual(len(init_resp.data['available_plans']), 2)

        # 2. Initiate renewal order (local test mode)
        renew_url = reverse('centre-billing-renew')
        renew_resp = self.client.post(renew_url, {'plan_code': 'annual'}, format='json')
        self.assertEqual(renew_resp.status_code, status.HTTP_201_CREATED)
        order_id = renew_resp.data['order_id']
        self.assertEqual(renew_resp.data['amount'], '4999.00')
        self.assertEqual(renew_resp.data['gst_amount'], '899.82')
        self.assertEqual(renew_resp.data['total_amount'], '5898.82')

        # 3. Verify payment -> activates subscription
        verify_url = reverse('centre-billing-verify')
        verify_resp = self.client.post(
            verify_url,
            {
                'razorpay_order_id': order_id,
                'razorpay_payment_id': 'pay_local_test_106',
                'razorpay_signature': 'sig_local_test',
            },
            format='json',
        )
        self.assertEqual(verify_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(verify_resp.data['subscription']['is_active'])
        self.assertEqual(verify_resp.data['payment']['status'], 'captured')
        payment_id = verify_resp.data['payment']['id']
        invoice_number = verify_resp.data['payment']['invoice_number']

        # 4. Download GST invoice
        invoice_url = reverse('centre-invoice-download', kwargs={'payment_id': payment_id})
        inv_resp = self.client.get(invoice_url)
        self.assertEqual(inv_resp.status_code, status.HTTP_200_OK)
        self.assertIn(invoice_number, inv_resp.content.decode('utf-8'))
        self.assertIn('Rainbow CDC', inv_resp.content.decode('utf-8'))

        # Cross-centre invoice isolation
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.other_token)
        self.assertEqual(self.client.get(invoice_url).status_code, status.HTTP_404_NOT_FOUND)

        # 5. Renewal reminder triggers when expiry <= 30 days
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.centre_token)
        sub = CentreSubscription.objects.get(centre=self.centre)
        sub.expiry_date = timezone.now() + timedelta(days=10)
        sub.save(update_fields=['expiry_date'])
        reminder_resp = self.client.get(billing_url)
        self.assertTrue(reminder_resp.data['subscription']['renewal_reminder'])

        # 6. Raise recruitment request
        req_url = reverse('centre-recruitment-requests')
        create_req = self.client.post(
            req_url,
            {
                'role': 'Senior ABA Therapist',
                'urgency': 'urgent',
                'headcount': 2,
                'notes': 'Need RCI/BCaBA certified therapists.',
            },
            format='json',
        )
        self.assertEqual(create_req.status_code, status.HTTP_201_CREATED)
        req_id = create_req.data['id']
        self.assertEqual(create_req.data['status'], 'submitted')

        list_req = self.client.get(req_url)
        self.assertEqual(list_req.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_req.data), 1)

        # 7. Admin visibility & status update
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.admin_token)
        admin_list_url = reverse('admin-recruitment-requests')
        admin_list = self.client.get(admin_list_url)
        self.assertEqual(admin_list.status_code, status.HTTP_200_OK)
        self.assertEqual(len(admin_list.data), 1)

        admin_detail_url = reverse('admin-recruitment-request-detail', kwargs={'pk': req_id})
        admin_patch = self.client.patch(
            admin_detail_url,
            {'status': 'sourcing', 'admin_notes': 'Assigned to senior sourcing lead.'},
            format='json',
        )
        self.assertEqual(admin_patch.status_code, status.HTTP_200_OK)
        self.assertEqual(admin_patch.data['status'], 'sourcing')


class PartnerReferralStory111Tests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='refpartner@thera.in',
            email='refpartner@thera.in',
            password='password123',
            first_name='Riya',
            last_name='Partner',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.user,
            phone_number='9876543210',
            company_name='Riya Talent Partners',
        )
        PartnerSubscription.objects.create(
            partner=self.partner,
            is_active=True,
        )
        token, _ = Token.objects.get_or_create(user=self.user)
        self.partner_token = token.key

    def test_partner_gets_unique_referral_code_and_overview_exposes_it(self):
        self.assertTrue(self.partner.referral_code.startswith('TLP-'))
        self.assertEqual(len(self.partner.referral_code), 10)

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.partner_token)
        resp = self.client.get(reverse('partner-dashboard-overview'))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data['partner']['referral_code'], self.partner.referral_code)
        self.assertEqual(
            resp.data['partner']['referral_path'],
            f"/therapist/register?ref={self.partner.referral_code}",
        )

    def test_therapist_registration_and_inquiry_capture_referral_code(self):
        reg_resp = self.client.post(
            reverse('therapist-register'),
            {
                'name': 'Referred Therapist',
                'email': 'referred-therapist@thera.in',
                'phone_number': '9988776655',
                'password': 'password123',
                'confirm_password': 'password123',
                'otp_channel': 'email',
                'referral_code': self.partner.referral_code.lower(),
            },
            format='json',
        )
        self.assertEqual(reg_resp.status_code, status.HTTP_201_CREATED)
        therapist = TherapistProfile.objects.get(user__email='referred-therapist@thera.in')
        self.assertEqual(therapist.referred_by, self.partner)
        self.assertEqual(therapist.referral_code_used, self.partner.referral_code)

        inq_resp = self.client.post(
            reverse('inquiry-create'),
            {
                'inquiry_type': 'therapist',
                'name': 'Referred Inquiry',
                'email': 'referred-inq@thera.in',
                'message': 'Interested via referral link',
                'consent': True,
                'referral_code': self.partner.referral_code,
            },
            format='json',
        )
        self.assertEqual(inq_resp.status_code, status.HTTP_201_CREATED)
        inquiry = Inquiry.objects.get(pk=inq_resp.data['id'])
        self.assertEqual(inquiry.referred_by, self.partner)
        self.assertEqual(inquiry.referral_code_used, self.partner.referral_code)


class PartnerReferralStory112Tests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='ref112@thera.in',
            email='ref112@thera.in',
            password='password123',
            first_name='Maya',
            last_name='Partner',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.user,
            phone_number='9876500112',
            company_name='Maya Talent',
        )
        PartnerSubscription.objects.create(partner=self.partner, is_active=True)
        token, _ = Token.objects.get_or_create(user=self.user)
        self.partner_token = token.key

        self.vacancy = Vacancy.objects.create(
            title='Pediatric SLP',
            slug='pediatric-slp-112',
            location='Bengaluru',
            employment_type='full_time',
            summary='Pediatric speech role.',
            status='active',
        )

    def test_share_vacancies_and_consent_enforced_referral_submission(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.partner_token)

        vac_resp = self.client.get(reverse('partner-vacancies'))
        self.assertEqual(vac_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(any(
            v['id'] == str(self.vacancy.id)
            and f"ref={self.partner.referral_code}" in v['share_path']
            for v in vac_resp.data
        ))

        referrals_url = reverse('partner-referrals')
        # Blocked without consent
        no_consent = self.client.post(
            referrals_url,
            {
                'candidate_name': 'Priya Nair',
                'candidate_email': 'priya112@thera.in',
                'candidate_phone': '9900112233',
                'specialisation': 'Speech Therapy',
                'experience_years': 3,
                'vacancy': str(self.vacancy.id),
                'consent_confirmed': False,
            },
            format='json',
        )
        self.assertEqual(no_consent.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('consent_confirmed', no_consent.data)

        # Succeeds with consent
        ok_resp = self.client.post(
            referrals_url,
            {
                'candidate_name': 'Priya Nair',
                'candidate_email': 'priya112@thera.in',
                'candidate_phone': '9900112233',
                'specialisation': 'Speech Therapy',
                'experience_years': 3,
                'vacancy': str(self.vacancy.id),
                'consent_confirmed': True,
            },
            format='json',
        )
        self.assertEqual(ok_resp.status_code, status.HTTP_201_CREATED)
        self.assertIsNotNone(ok_resp.data['consent_timestamp'])
        self.assertEqual(ok_resp.data['status'], 'referred')

        # Duplicate referral for same vacancy blocked
        dup_resp = self.client.post(
            referrals_url,
            {
                'candidate_name': 'Priya Nair',
                'candidate_email': 'priya112@thera.in',
                'candidate_phone': '9900112233',
                'vacancy': str(self.vacancy.id),
                'consent_confirmed': True,
            },
            format='json',
        )
        self.assertEqual(dup_resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('candidate_email', dup_resp.data)


class PartnerReferralStory113Tests(APITestCase):
    def setUp(self):
        self.partner_a_user = User.objects.create_user(
            username='pa113@thera.in', email='pa113@thera.in', password='password123'
        )
        self.partner_a = PartnerProfile.objects.create(
            user=self.partner_a_user, phone_number='9800000113', company_name='Partner A'
        )
        PartnerSubscription.objects.create(partner=self.partner_a, is_active=True)
        self.token_a = Token.objects.get_or_create(user=self.partner_a_user)[0].key

        self.partner_b_user = User.objects.create_user(
            username='pb113@thera.in', email='pb113@thera.in', password='password123'
        )
        self.partner_b = PartnerProfile.objects.create(
            user=self.partner_b_user, phone_number='9800000114', company_name='Partner B'
        )
        PartnerSubscription.objects.create(partner=self.partner_b, is_active=True)
        self.token_b = Token.objects.get_or_create(user=self.partner_b_user)[0].key

        self.therapist_user = User.objects.create_user(
            username='ther113@thera.in', email='ther113@thera.in', password='password123',
            first_name='Asha', last_name='Rao'
        )
        self.therapist = TherapistProfile.objects.create(
            user=self.therapist_user, phone_number='9911223344', is_verified=True, verification_status='verified'
        )
        self.vacancy = Vacancy.objects.create(
            title='OT Specialist', slug='ot-113', location='Pune',
            employment_type='full_time', summary='OT role', status='active'
        )
        self.referral = TherapistReferral.objects.create(
            partner=self.partner_a,
            vacancy=self.vacancy,
            candidate_name='Asha Rao',
            candidate_email='ther113@thera.in',
            candidate_phone='9911223344',
            consent_confirmed=True,
        )

    def test_pipeline_sync_filtering_and_partner_isolation(self):
        # JobApplication transitions automatically sync TherapistReferral.status
        app = JobApplication.objects.create(
            therapist=self.therapist,
            vacancy=self.vacancy,
            status='shortlisted',
        )
        self.referral.refresh_from_db()
        self.assertEqual(self.referral.status, 'shortlisted')

        app.status = 'joined'
        app.save()
        self.referral.refresh_from_db()
        self.assertEqual(self.referral.status, 'placed')

        # Partner A sees referral & can filter by status/search
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_a)
        url = reverse('partner-referrals')
        list_resp = self.client.get(url, {'status': 'placed', 'search': 'Asha'})
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 1)
        self.assertEqual(list_resp.data[0]['status'], 'placed')

        # Partner B cannot see Partner A's referrals
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_b)
        b_resp = self.client.get(url)
        self.assertEqual(b_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(b_resp.data), 0)


class PartnerReferralStory114Tests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='earn114@thera.in', email='earn114@thera.in', password='password123'
        )
        self.partner = PartnerProfile.objects.create(
            user=self.user, phone_number='9800000115', company_name='Earn Partner'
        )
        PartnerSubscription.objects.create(partner=self.partner, is_active=True)
        self.token = Token.objects.get_or_create(user=self.user)[0].key

        self.referral = TherapistReferral.objects.create(
            partner=self.partner,
            candidate_name='Placed Therapist',
            candidate_email='placed114@thera.in',
            candidate_phone='9922334455',
            consent_confirmed=True,
        )

    def test_commission_created_on_placement_and_overwithdrawal_blocked(self):
        self.referral.status = 'placed'
        self.referral.save()

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token)
        earnings_resp = self.client.get(reverse('partner-earnings'))
        self.assertEqual(earnings_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(earnings_resp.data['summary']['total_earned'], '2500.00')
        self.assertEqual(earnings_resp.data['summary']['eligible_balance'], '2500.00')
        self.assertEqual(len(earnings_resp.data['commissions']), 1)

        payouts_url = reverse('partner-payouts')
        # Below minimum threshold blocked
        low_resp = self.client.post(
            payouts_url,
            {'amount': '500.00', 'payout_method': 'upi', 'payout_details': 'earn@upi'},
            format='json',
        )
        self.assertEqual(low_resp.status_code, status.HTTP_400_BAD_REQUEST)

        # Over-withdrawal blocked
        over_resp = self.client.post(
            payouts_url,
            {'amount': '3000.00', 'payout_method': 'upi', 'payout_details': 'earn@upi'},
            format='json',
        )
        self.assertEqual(over_resp.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid payout succeeds and reduces remaining eligible balance
        ok_resp = self.client.post(
            payouts_url,
            {'amount': '1500.00', 'payout_method': 'upi', 'payout_details': 'earn@upi'},
            format='json',
        )
        self.assertEqual(ok_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ok_resp.data['status'], 'requested')

        after_resp = self.client.get(reverse('partner-earnings'))
        self.assertEqual(after_resp.data['summary']['eligible_balance'], '1000.00')
        self.assertEqual(len(after_resp.data['payouts']), 1)


class PartnerReferralStory115Tests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='lead115@thera.in',
            email='lead115@thera.in',
            password='password123',
            first_name='Aarav',
            last_name='Partner',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.user, phone_number='9800000116', company_name='Aarav Recruiting'
        )
        PartnerSubscription.objects.create(partner=self.partner, is_active=True)
        self.token = Token.objects.get_or_create(user=self.user)[0].key

        for idx in range(3):
            TherapistReferral.objects.create(
                partner=self.partner,
                candidate_name=f'Placed {idx}',
                candidate_email=f'p115-{idx}@thera.in',
                candidate_phone='9900000000',
                consent_confirmed=True,
                status='placed',
            )

    def test_leaderboard_certificate_and_support_tickets(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token)

        lb_resp = self.client.get(reverse('partner-leaderboard'))
        self.assertEqual(lb_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(lb_resp.data['current_partner']['tier'], 'Silver Partner')
        self.assertEqual(lb_resp.data['current_partner']['placements_count'], 3)
        # Ensure private contact info is not leaked
        for row in lb_resp.data['leaderboard']:
            self.assertNotIn('email', row)
            self.assertNotIn('phone_number', row)

        cert_resp = self.client.get(reverse('partner-certificate'))
        self.assertEqual(cert_resp.status_code, status.HTTP_200_OK)
        body = cert_resp.content.decode('utf-8')
        self.assertIn('Aarav Recruiting', body)
        self.assertIn(self.partner.referral_code, body)

        support_url = reverse('partner-support')
        create_resp = self.client.post(
            support_url,
            {
                'subject': 'Commission query',
                'category': 'payouts',
                'message': 'Please confirm payout cycle.',
            },
            format='json',
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        list_resp = self.client.get(support_url)
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 1)
        self.assertEqual(list_resp.data[0]['subject'], 'Commission query')


class AdminStory121Tests(APITestCase):
    def setUp(self):
        self.superuser = User.objects.create_superuser(
            username='superadmin',
            email='superadmin@theralink.in',
            password='Password123!',
            first_name='Super',
            last_name='Admin',
        )
        self.staff_user = User.objects.create_user(
            username='staffrecruiter',
            email='staff@theralink.in',
            password='Password123!',
            first_name='Staff',
            last_name='Recruiter',
            is_staff=True,
            is_superuser=False,
        )
        self.therapist_user = User.objects.create_user(
            username='therapist121@example.com',
            email='therapist121@example.com',
            password='Password123!',
            first_name='Asha',
            last_name='Menon',
        )
        self.therapist = TherapistProfile.objects.create(
            user=self.therapist_user,
            phone_number='+91 9876543210',
            qualifications='MOT',
            specialisations='OT',
            license_number='OT-121',
            verification_status='pending',
        )
        self.centre_user = User.objects.create_user(
            username='centre121@example.com',
            email='centre121@example.com',
            password='Password123!',
        )
        self.centre = CentreProfile.objects.create(
            user=self.centre_user,
            centre_name='Bloom CDC',
            contact_person='Dr. Rao',
            phone_number='+91 9123456780',
            location='Kochi',
            verification_status='pending',
        )
        self.partner_user = User.objects.create_user(
            username='partner121@example.com',
            email='partner121@example.com',
            password='Password123!',
            first_name='Vikram',
            last_name='S',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.partner_user,
            phone_number='+91 9988776655',
            company_name='CareBridge Partners',
            country='India',
        )

    def test_non_admin_cannot_verify_or_manage_recruiters(self):
        self.client.force_authenticate(user=self.therapist_user)
        resp_t = self.client.patch(
            reverse('admin-therapist-verify', args=[self.therapist.id]),
            {'verification_status': 'verified'},
            format='json',
        )
        self.assertEqual(resp_t.status_code, status.HTTP_403_FORBIDDEN)

        resp_c = self.client.patch(
            reverse('admin-centre-verify', args=[self.centre.id]),
            {'verification_status': 'verified'},
            format='json',
        )
        self.assertEqual(resp_c.status_code, status.HTTP_403_FORBIDDEN)

        resp_p = self.client.patch(
            reverse('admin-partner-verify', args=[self.partner_user.id]),
            {'verification_status': 'verified'},
            format='json',
        )
        self.assertEqual(resp_p.status_code, status.HTTP_403_FORBIDDEN)

        resp_r = self.client.post(
            reverse('admin-recruiter-list'),
            {'name': 'Blocked', 'email': 'blocked@theralink.in'},
            format='json',
        )
        self.assertEqual(resp_r.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_admin_verifies_users_and_logs_activity(self):
        self.client.force_authenticate(user=self.staff_user)

        t_resp = self.client.patch(
            reverse('admin-therapist-verify', args=[self.therapist.id]),
            {'verification_status': 'verified', 'verification_notes': 'License checked'},
            format='json',
        )
        self.assertEqual(t_resp.status_code, status.HTTP_200_OK)
        self.therapist.refresh_from_db()
        self.assertTrue(self.therapist.is_verified)
        self.assertIsNotNone(self.therapist.verified_at)

        c_resp = self.client.patch(
            reverse('admin-centre-verify', args=[self.centre.id]),
            {'verification_status': 'rejected', 'verification_notes': 'Missing registration doc'},
            format='json',
        )
        self.assertEqual(c_resp.status_code, status.HTTP_200_OK)
        self.centre.refresh_from_db()
        self.assertFalse(self.centre.is_verified)
        self.assertEqual(self.centre.verification_notes, 'Missing registration doc')

        p_resp = self.client.patch(
            reverse('admin-partner-verify', args=[self.partner_user.id]),
            {'verification_status': 'verified', 'verification_notes': 'Partner approved'},
            format='json',
        )
        self.assertEqual(p_resp.status_code, status.HTTP_200_OK)
        self.partner.refresh_from_db()
        self.assertTrue(self.partner.is_verified)

        logs_resp = self.client.get(reverse('admin-activity-logs'))
        self.assertEqual(logs_resp.status_code, status.HTTP_200_OK)
        actions = [entry['action'] for entry in logs_resp.data]
        self.assertIn('therapist_verified', actions)
        self.assertIn('centre_rejected', actions)
        self.assertIn('partner_verified', actions)

        # Staff non-superuser cannot manage internal recruiters
        rec_denied = self.client.get(reverse('admin-recruiter-list'))
        self.assertEqual(rec_denied.status_code, status.HTTP_403_FORBIDDEN)

    def test_superadmin_creates_and_toggles_internal_recruiter(self):
        self.client.force_authenticate(user=self.superuser)

        create_resp = self.client.post(
            reverse('admin-recruiter-list'),
            {
                'name': 'Priya Nair',
                'email': 'priya.recruiter@theralink.in',
                'phone_number': '+91 9000011111',
                'department': 'Clinical Staffing',
                'password': 'RecruitPass123!',
            },
            format='json',
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        recruiter_id = create_resp.data['id']
        recruiter_user = User.objects.get(email='priya.recruiter@theralink.in')
        self.assertTrue(recruiter_user.is_staff)
        self.assertFalse(recruiter_user.is_superuser)

        # Toggle inactive
        patch_resp = self.client.patch(
            reverse('admin-recruiter-detail', args=[recruiter_id]),
            {'is_active': False},
            format='json',
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        recruiter_user.refresh_from_db()
        self.assertFalse(recruiter_user.is_active)

        self.assertTrue(AdminActivityLog.objects.filter(action='recruiter_created').exists())
        self.assertTrue(AdminActivityLog.objects.filter(action='recruiter_updated').exists())


class AdminStory122Tests(APITestCase):
    def setUp(self):
        self.admin_user = User.objects.create_user(
            username='admin122',
            email='admin122@theralink.in',
            password='Password123!',
            is_staff=True,
        )
        self.centre_user = User.objects.create_user(
            username='centre122@example.com',
            email='centre122@example.com',
            password='Password123!',
        )
        self.centre = CentreProfile.objects.create(
            user=self.centre_user,
            centre_name='Horizon CDC',
            contact_person='Dr. Sen',
            phone_number='+91 9811122233',
            location='Pune',
            verification_status='verified',
            is_verified=True,
        )
        self.vacancy = Vacancy.objects.create(
            centre=self.centre,
            title='Pending Speech Role',
            slug='pending-speech-role-122',
            status='draft',
            approval_status='pending',
            summary='Needs admin approval before publishing.',
        )
        self.partner_user = User.objects.create_user(
            username='partner122@example.com',
            email='partner122@example.com',
            password='Password123!',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.partner_user,
            phone_number='+91 9822233344',
            company_name='TheraConnect',
            country='India',
        )
        self.candidate = Candidate.objects.create(
            first_name='Meera',
            last_name='K',
            email='meera122@example.com',
            phone_number='+91 9833344455',
            job_role='Occupational Therapist',
            location='Pune',
            experience_years=3,
            skills='Sensory Integration, Pediatric OT',
        )
        self.cand_request = CandidateRequest.objects.create(
            partner=self.partner,
            candidate=self.candidate,
            status='pending',
        )

    def test_vacancy_approval_flow_and_public_visibility(self):
        # Pending vacancy is not public
        public_before = self.client.get(reverse('vacancy-list'))
        self.assertFalse(any(v['id'] == str(self.vacancy.id) for v in public_before.data))

        self.client.force_authenticate(user=self.admin_user)
        review_url = reverse('admin-vacancy-review', args=[self.vacancy.id])

        # Request edits
        edits_resp = self.client.post(
            review_url,
            {'action': 'request_edits', 'notes': 'Add salary range'},
            format='json',
        )
        self.assertEqual(edits_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(edits_resp.data['approval_status'], 'changes_requested')
        self.assertEqual(edits_resp.data['approval_notes'], 'Add salary range')

        # Approve -> becomes active & public
        approve_resp = self.client.post(
            review_url,
            {'action': 'approve', 'notes': 'Looks good'},
            format='json',
        )
        self.assertEqual(approve_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(approve_resp.data['approval_status'], 'approved')
        self.assertEqual(approve_resp.data['status'], 'active')

        self.client.force_authenticate(user=None)
        public_after = self.client.get(reverse('vacancy-list'))
        self.assertTrue(any(v['id'] == str(self.vacancy.id) for v in public_after.data))

    def test_candidate_db_and_candidate_request_transitions(self):
        self.client.force_authenticate(user=self.admin_user)

        # Create candidate via admin API
        create_resp = self.client.post(
            reverse('admin-candidate-list'),
            {
                'first_name': 'Rohan',
                'last_name': 'Das',
                'email': 'rohan122@example.com',
                'phone_number': '+91 9844455566',
                'job_role': 'Speech Therapist',
                'location': 'Bengaluru',
                'experience_years': 4,
                'skills': 'AAC, Stuttering',
            },
            format='json',
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)

        # Search candidates
        search_resp = self.client.get(reverse('admin-candidate-list'), {'q': 'rohan122@example.com'})
        self.assertEqual(search_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(search_resp.data), 1)

        # Approve CandidateRequest with coordination notes
        req_url = reverse('admin-candidate-request-detail', args=[self.cand_request.id])
        patch_resp = self.client.patch(
            req_url,
            {'status': 'approved', 'request_notes': 'Intro call scheduled for Friday'},
            format='json',
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data['status'], 'approved')
        self.assertEqual(patch_resp.data['request_notes'], 'Intro call scheduled for Friday')

        # Edit Centre Database record
        centre_resp = self.client.patch(
            reverse('admin-centre-verify', args=[self.centre.id]),
            {'location': 'Mumbai'},
            format='json',
        )
        self.assertEqual(centre_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(centre_resp.data['location'], 'Mumbai')


class AdminStory123Tests(APITestCase):
    def setUp(self):
        self.recruiter = User.objects.create_user(
            username='recruiter123',
            email='recruiter123@theralink.in',
            password='Password123!',
            is_staff=True,
        )
        self.partner_user = User.objects.create_user(
            username='partner123@example.com',
            email='partner123@example.com',
            password='Password123!',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.partner_user,
            phone_number='+91 9800001234',
            company_name='BridgeCare',
            country='India',
        )
        self.therapist_user = User.objects.create_user(
            username='therapist123@example.com',
            email='therapist123@example.com',
            password='Password123!',
            first_name='Neha',
            last_name='Verma',
        )
        self.therapist = TherapistProfile.objects.create(
            user=self.therapist_user,
            phone_number='+91 9811112222',
            qualifications='MASLP',
            specialisations='Speech Therapy',
            is_verified=True,
            verification_status='verified',
        )
        self.vacancy = Vacancy.objects.create(
            title='Pediatric SLP',
            slug='pediatric-slp-123',
            status='active',
            approval_status='approved',
            summary='Full time SLP role.',
        )
        self.referral = TherapistReferral.objects.create(
            partner=self.partner,
            therapist=self.therapist,
            vacancy=self.vacancy,
            candidate_name='Neha Verma',
            candidate_email='therapist123@example.com',
            candidate_phone='+91 9811112222',
            consent_confirmed=True,
        )
        self.application = JobApplication.objects.create(
            therapist=self.therapist,
            vacancy=self.vacancy,
            status='submitted',
        )

    def test_full_crm_pipeline_transitions_and_referral_sync(self):
        self.client.force_authenticate(user=self.recruiter)

        pipeline_resp = self.client.get(reverse('admin-crm-pipeline'))
        self.assertEqual(pipeline_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(any(a['id'] == str(self.application.id) for a in pipeline_resp.data['applications']))

        app_url = reverse('admin-crm-application-update', args=[self.application.id])

        # 1. Shortlist -> Schedule interview
        r1 = self.client.patch(
            app_url,
            {
                'status': 'interview_scheduled',
                'interview_scheduled_at': '2026-12-28T10:30:00Z',
                'interview_mode': 'video',
                'interview_location': 'https://meet.example.com/123',
            },
            format='json',
        )
        self.assertEqual(r1.status_code, status.HTTP_200_OK)
        self.assertEqual(r1.data['status'], 'interview_scheduled')
        self.assertIsNotNone(r1.data['latest_interview'])

        # 2. Record interview feedback & issue offer
        r2 = self.client.patch(
            app_url,
            {
                'interview_outcome': 'recommended',
                'interview_feedback': 'Strong clinical depth',
                'offer_status': 'issued',
                'offer_role': 'Senior SLP',
                'offer_compensation': '65,000/mo',
            },
            format='json',
        )
        self.assertEqual(r2.status_code, status.HTTP_200_OK)
        self.assertEqual(r2.data['status'], 'offer_issued')
        self.assertEqual(r2.data['latest_interview']['outcome'], 'recommended')

        # 3. Confirm joining -> syncs referral to placed
        r3 = self.client.patch(
            app_url,
            {
                'joining_status': 'joined',
                'joining_date': '2027-01-05',
            },
            format='json',
        )
        self.assertEqual(r3.status_code, status.HTTP_200_OK)
        self.assertEqual(r3.data['status'], 'joined')
        self.referral.refresh_from_db()
        self.assertEqual(self.referral.status, 'placed')
        self.assertTrue(AdminActivityLog.objects.filter(action='crm_application_joined').exists())


class AdminStory124Tests(APITestCase):
    def setUp(self):
        self.recruiter = User.objects.create_user(
            username='recruiter124',
            email='recruiter124@theralink.in',
            password='Password123!',
            first_name='Riya',
            last_name='Sharma',
            is_staff=True,
        )
        self.candidate = Candidate.objects.create(
            first_name='Anil',
            last_name='Menon',
            email='anil124@example.com',
            phone_number='+91 9811122244',
            job_role='Occupational Therapist',
            location='Kochi',
            experience_years=2,
            skills='Pediatric OT',
        )

    def test_communication_logs_and_reminder_filtering(self):
        from datetime import timedelta
        self.client.force_authenticate(user=self.recruiter)

        comm_url = reverse('admin-crm-communication-list')
        c_resp = self.client.post(
            comm_url,
            {
                'target_type': 'candidate',
                'target_id': str(self.candidate.id),
                'target_label': 'Anil Menon',
                'channel': 'whatsapp',
                'summary': 'Shared Kochi CDC vacancy details',
            },
            format='json',
        )
        self.assertEqual(c_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(c_resp.data['author_name'], 'Riya Sharma')

        list_comm = self.client.get(comm_url, {'target_type': 'candidate', 'target_id': str(self.candidate.id)})
        self.assertEqual(list_comm.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_comm.data), 1)

        rem_url = reverse('admin-crm-reminder-list')
        now = timezone.now()
        overdue_resp = self.client.post(
            rem_url,
            {
                'target_type': 'candidate',
                'target_id': str(self.candidate.id),
                'target_label': 'Anil Menon',
                'due_at': (now - timedelta(hours=3)).isoformat(),
                'note': 'Overdue call back',
            },
            format='json',
        )
        self.assertEqual(overdue_resp.status_code, status.HTTP_201_CREATED)
        overdue_id = overdue_resp.data['id']

        upcoming_resp = self.client.post(
            rem_url,
            {
                'target_type': 'candidate',
                'target_id': str(self.candidate.id),
                'target_label': 'Anil Menon',
                'due_at': (now + timedelta(days=2)).isoformat(),
                'note': 'Upcoming follow-up',
            },
            format='json',
        )
        self.assertEqual(upcoming_resp.status_code, status.HTTP_201_CREATED)

        # Filter overdue
        ov_list = self.client.get(rem_url, {'filter': 'overdue'})
        self.assertTrue(any(r['id'] == overdue_id and r['is_overdue'] for r in ov_list.data))

        # Filter upcoming
        up_list = self.client.get(rem_url, {'filter': 'upcoming'})
        self.assertFalse(any(r['id'] == overdue_id for r in up_list.data))
        self.assertTrue(any(r['note'] == 'Upcoming follow-up' for r in up_list.data))

        # Mark overdue complete -> moves to completed filter
        patch_resp = self.client.patch(
            reverse('admin-crm-reminder-detail', args=[overdue_id]),
            {'is_completed': True},
            format='json',
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(patch_resp.data['is_completed'])

        comp_list = self.client.get(rem_url, {'filter': 'completed'})
        self.assertTrue(any(r['id'] == overdue_id for r in comp_list.data))


class Story125AdminCMSSupportPermissionsLogsTests(APITestCase):
    def setUp(self):
        self.superuser = User.objects.create_user(
            username='superadmin125@theralink.in',
            email='superadmin125@theralink.in',
            password='Password123!',
            is_staff=True,
            is_superuser=True,
        )
        self.recruiter_user = User.objects.create_user(
            username='recruiter125@theralink.in',
            email='recruiter125@theralink.in',
            password='Password123!',
            first_name='Riya',
            last_name='Menon',
            is_staff=True,
            is_superuser=False,
        )
        from .models import InternalRecruiterProfile
        self.recruiter_profile = InternalRecruiterProfile.objects.create(
            user=self.recruiter_user,
            department='Recruitment Operations',
            invited_by=self.superuser,
            can_manage_cms=False,
            can_manage_support=True,
            can_view_logs=False,
        )

    def test_cms_crud_and_public_visibility(self):
        self.client.force_authenticate(user=self.superuser)

        # Create published blog article -> visible immediately on public /blog/
        blog_resp = self.client.post(
            '/api/v1/admin/cms/blogs/',
            {
                'title': 'Speech Therapy Trends 2026',
                'slug': '',
                'category': 'Clinical',
                'summary': 'Key trends for pediatric SLPs.',
                'content': 'Detailed article body.',
                'is_published': True,
            },
            format='json',
        )
        self.assertEqual(blog_resp.status_code, status.HTTP_201_CREATED)

        # Create published announcement -> visible on public /announcements/
        ann_resp = self.client.post(
            '/api/v1/admin/cms/announcements/',
            {
                'title': 'New Kochi Hiring Drive',
                'message': 'Apply before Friday.',
                'badge': 'Hiring',
                'is_published': True,
            },
            format='json',
        )
        self.assertEqual(ann_resp.status_code, status.HTTP_201_CREATED)

        self.client.force_authenticate(user=None)
        public_blogs = self.client.get('/api/v1/blog/')
        self.assertEqual(public_blogs.status_code, status.HTTP_200_OK)
        self.assertTrue(any(b['title'] == 'Speech Therapy Trends 2026' for b in public_blogs.data))

        public_anns = self.client.get('/api/v1/announcements/')
        self.assertEqual(public_anns.status_code, status.HTTP_200_OK)
        self.assertTrue(any(a['title'] == 'New Kochi Hiring Drive' for a in public_anns.data))

    def test_support_ticket_submission_assign_reply_resolve(self):
        submit_resp = self.client.post(
            '/api/v1/support/',
            {
                'requester_name': 'Asha Kurian',
                'requester_email': 'asha@example.com',
                'requester_role': 'therapist',
                'subject': 'Certificate upload issue',
                'category': 'technical',
                'message': 'Cannot upload PDF certificate.',
            },
            format='json',
        )
        self.assertEqual(submit_resp.status_code, status.HTTP_201_CREATED)
        ticket_id = submit_resp.data['id']

        self.client.force_authenticate(user=self.recruiter_user)
        patch_resp = self.client.patch(
            f'/api/v1/admin/support-tickets/{ticket_id}/',
            {
                'assigned_to': self.recruiter_user.id,
                'status': 'resolved',
                'admin_reply': 'Fixed upload size limit, please retry.',
            },
            format='json',
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data['status'], 'resolved')
        self.assertEqual(patch_resp.data['assigned_to'], self.recruiter_user.id)

    def test_permissions_enforced_and_activity_logs_readonly(self):
        # Recruiter without can_manage_cms or can_view_logs gets 403
        self.client.force_authenticate(user=self.recruiter_user)
        self.assertEqual(self.client.get('/api/v1/admin/cms/faqs/').status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(self.client.get('/api/v1/admin/activity-logs/').status_code, status.HTTP_403_FORBIDDEN)

        # Superuser grants can_manage_cms and can_view_logs
        self.client.force_authenticate(user=self.superuser)
        grant_resp = self.client.patch(
            f'/api/v1/admin/recruiters/{self.recruiter_profile.id}/',
            {'can_manage_cms': True, 'can_view_logs': True},
            format='json',
        )
        self.assertEqual(grant_resp.status_code, status.HTTP_200_OK)

        # Recruiter now succeeds
        self.client.force_authenticate(user=self.recruiter_user)
        self.assertEqual(self.client.get('/api/v1/admin/cms/faqs/').status_code, status.HTTP_200_OK)
        logs_resp = self.client.get('/api/v1/admin/activity-logs/')
        self.assertEqual(logs_resp.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(logs_resp.data), 1)
        log_id = logs_resp.data[0]['id']

        # Activity logs are read-only via API
        self.assertEqual(
            self.client.post('/api/v1/admin/activity-logs/', {'action': 'tamper'}, format='json').status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )
        self.assertEqual(
            self.client.delete('/api/v1/admin/activity-logs/').status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )
        self.assertEqual(
            self.client.patch(f'/api/v1/admin/activity-logs/{log_id}/', {'action': 'tamper'}, format='json').status_code,
            status.HTTP_404_NOT_FOUND,
        )


class AdminReportsTestCase(APITestCase):
    def setUp(self):
        from datetime import timedelta
        from django.utils import timezone
        from .models import (
            CentreProfile,
            JobApplication,
            PartnerProfile,
            ReferralCommission,
            TherapistProfile,
            TherapistReferral,
            Vacancy,
        )

        self.admin = User.objects.create_user(
            username='reports-admin@theralink.in',
            email='reports-admin@theralink.in',
            password='StrongPassword123!',
            is_staff=True,
        )
        self.non_admin = User.objects.create_user(
            username='regular-user@theralink.in',
            email='regular-user@theralink.in',
            password='StrongPassword123!',
        )

        centre_user = User.objects.create_user(
            username='centre-rep@theralink.in',
            email='centre-rep@theralink.in',
            password='StrongPassword123!',
        )
        self.centre = CentreProfile.objects.create(
            user=centre_user,
            centre_name='Rainbow Care Centre',
            contact_person='Meera',
            phone_number='9876543210',
            location='Kochi',
            is_verified=True,
            verification_status='verified',
        )
        self.vacancy = Vacancy.objects.create(
            centre=self.centre,
            title='Pediatric Speech Therapist',
            slug='pediatric-speech-therapist-reports',
            status='active',
            approval_status='approved',
            summary='Speech therapy role',
        )

        now = timezone.now()
        statuses = ['submitted', 'shortlisted', 'interview_scheduled', 'offer_issued', 'joined']
        for idx, st in enumerate(statuses):
            t_user = User.objects.create_user(
                username=f'therapist-rep-{idx}@theralink.in',
                email=f'therapist-rep-{idx}@theralink.in',
                password='StrongPassword123!',
            )
            t_profile = TherapistProfile.objects.create(
                user=t_user,
                phone_number=f'987650100{idx}',
                is_verified=True,
                verification_status='verified',
            )
            app = JobApplication.objects.create(
                therapist=t_profile,
                vacancy=self.vacancy,
                status=st,
                offer_status='accepted' if st == 'joined' else ('issued' if st == 'offer_issued' else 'not_issued'),
                joining_status='joined' if st == 'joined' else 'not_confirmed',
                joining_date=(now.date() + timedelta(days=10)) if st == 'joined' else None,
            )
            if st == 'offer_issued':
                app.offer_issued_at = now + timedelta(days=4)
                app.save(update_fields=['offer_issued_at'])

        partner_user = User.objects.create_user(
            username='partner-rep@theralink.in',
            email='partner-rep@theralink.in',
            password='StrongPassword123!',
        )
        self.partner = PartnerProfile.objects.create(
            user=partner_user,
            company_name='CareConnect Partners',
            phone_number='9876500001',
            is_verified=True,
            verification_status='verified',
        )
        ref = TherapistReferral.objects.create(
            partner=self.partner,
            vacancy=self.vacancy,
            candidate_name='Neha',
            candidate_email='neha@example.com',
            candidate_phone='9876500002',
            consent_confirmed=True,
            status='placed',
        )
        ReferralCommission.objects.get_or_create(
            referral=ref,
            defaults={
                'partner': self.partner,
                'amount': '2500.00',
                'status': 'eligible',
            },
        )

    def test_conversion_funnel_and_time_to_hire_calculations(self):
        self.client.force_authenticate(user=self.admin)

        funnel_resp = self.client.get('/api/v1/admin/reports/?report_type=conversion_funnel')
        self.assertEqual(funnel_resp.status_code, status.HTTP_200_OK)
        summary = funnel_resp.data['summary']
        self.assertEqual(summary['total_applied'], 5)
        self.assertEqual(summary['shortlisted'], 4)
        self.assertEqual(summary['interviews'], 3)
        self.assertEqual(summary['offers'], 2)
        self.assertEqual(summary['joined'], 1)
        self.assertEqual(summary['overall_conversion_rate'], 20.0)

        tth_resp = self.client.get('/api/v1/admin/reports/?report_type=time_to_hire')
        self.assertEqual(tth_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(tth_resp.data['summary']['total_hires'], 1)
        self.assertEqual(tth_resp.data['summary']['avg_days_to_hire'], 10.0)
        self.assertEqual(tth_resp.data['summary']['avg_days_to_offer'], 4.0)
        self.assertEqual(len(tth_resp.data['vacancy_breakdown']), 1)

    def test_referral_operations_and_csv_pdf_exports(self):
        self.client.force_authenticate(user=self.admin)

        ref_resp = self.client.get('/api/v1/admin/reports/?report_type=referral_summary')
        self.assertEqual(ref_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(ref_resp.data['summary']['total_referrals'], 1)
        self.assertEqual(ref_resp.data['summary']['placed_referrals'], 1)
        self.assertEqual(ref_resp.data['summary']['eligible_commission'], 2500.0)

        ops_resp = self.client.get('/api/v1/admin/reports/?report_type=operations_overview')
        self.assertEqual(ops_resp.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(ops_resp.data['summary']['active_vacancies'], 1)

        csv_resp = self.client.get('/api/v1/admin/reports/export/?report_type=conversion_funnel&export_format=csv')
        self.assertEqual(csv_resp.status_code, status.HTTP_200_OK)
        self.assertIn('text/csv', csv_resp['Content-Type'])
        self.assertIn('Applied,5', csv_resp.content.decode('utf-8'))

        pdf_resp = self.client.get('/api/v1/admin/reports/export/?report_type=time_to_hire&export_format=pdf')
        self.assertEqual(pdf_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(pdf_resp['Content-Type'], 'application/pdf')
        self.assertTrue(pdf_resp.content.startswith(b'%PDF-1.4'))

    def test_reports_permissions_and_validation(self):
        self.client.force_authenticate(user=self.non_admin)
        self.assertEqual(self.client.get('/api/v1/admin/reports/').status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        self.assertEqual(
            self.client.get('/api/v1/admin/reports/?report_type=unknown').status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            self.client.get('/api/v1/admin/reports/?start_date=bad-date').status_code,
            status.HTTP_400_BAD_REQUEST,
        )


class PlatformPaymentsTestCase(APITestCase):
    def setUp(self):
        from .models import CentreProfile, RecruitmentRequest, Vacancy

        self.centre_user = User.objects.create_user(
            username='pay-centre@theralink.in',
            email='pay-centre@theralink.in',
            password='StrongPassword123!',
        )
        self.centre = CentreProfile.objects.create(
            user=self.centre_user,
            centre_name='Sunshine CDC',
            contact_person='Asha',
            phone_number='9876500111',
            location='Bengaluru',
            is_verified=True,
            verification_status='verified',
        )
        self.other_user = User.objects.create_user(
            username='other-centre@theralink.in',
            email='other-centre@theralink.in',
            password='StrongPassword123!',
        )
        CentreProfile.objects.create(
            user=self.other_user,
            centre_name='Other CDC',
            contact_person='Ravi',
            phone_number='9876500222',
            location='Pune',
            is_verified=True,
            verification_status='verified',
        )
        self.vacancy = Vacancy.objects.create(
            centre=self.centre,
            title='Occupational Therapist',
            slug='ot-sunshine-pay-test',
            status='active',
            approval_status='approved',
            is_featured=False,
            summary='OT role',
        )
        self.req = RecruitmentRequest.objects.create(
            centre=self.centre,
            role='Senior Speech Therapist',
            urgency='urgent',
            headcount=2,
        )

    def test_featured_job_checkout_and_signature_verification(self):
        from unittest.mock import MagicMock, patch

        self.client.force_authenticate(user=self.centre_user)

        with patch('Thera_App.payments.get_razorpay_client') as mock_rz, self.settings(
            RAZORPAY_KEY_ID='rzp_test_key', RAZORPAY_KEY_SECRET='rzp_test_secret'
        ):
            mock_client = MagicMock()
            mock_client.order.create.return_value = {'id': 'order_rzp_feat_1'}
            mock_rz.return_value = mock_client

            checkout_resp = self.client.post(
                '/api/v1/payments/checkout/',
                {'payment_type': 'featured_job', 'vacancy_id': str(self.vacancy.id)},
                format='json',
            )
            self.assertEqual(checkout_resp.status_code, status.HTTP_201_CREATED)
            self.assertEqual(checkout_resp.data['amount'], '999')
            self.assertEqual(checkout_resp.data['gst_amount'], '179.82')
            self.assertEqual(checkout_resp.data['total_amount'], '1178.82')

            mock_client.utility.verify_payment_signature.side_effect = Exception('Bad signature')
            bad_verify = self.client.post(
                '/api/v1/payments/verify/',
                {
                    'razorpay_order_id': 'order_rzp_feat_1',
                    'razorpay_payment_id': 'pay_rzp_1',
                    'razorpay_signature': 'bad_sig',
                },
                format='json',
            )
            self.assertEqual(bad_verify.status_code, status.HTTP_400_BAD_REQUEST)
            self.vacancy.refresh_from_db()
            self.assertFalse(self.vacancy.is_featured)

            mock_client.utility.verify_payment_signature.side_effect = None
            ok_verify = self.client.post(
                '/api/v1/payments/verify/',
                {
                    'razorpay_order_id': 'order_rzp_feat_1',
                    'razorpay_payment_id': 'pay_rzp_1',
                    'razorpay_signature': 'good_sig',
                },
                format='json',
            )
            self.assertEqual(ok_verify.status_code, status.HTTP_200_OK)
            self.vacancy.refresh_from_db()
            self.assertTrue(self.vacancy.is_featured)

    def test_recruitment_service_idempotent_webhook_and_ownership(self):
        import json
        from .models import PlatformPayment

        self.client.force_authenticate(user=self.other_user)
        forbidden_resp = self.client.post(
            '/api/v1/payments/checkout/',
            {'payment_type': 'featured_job', 'vacancy_id': str(self.vacancy.id)},
            format='json',
        )
        self.assertEqual(forbidden_resp.status_code, status.HTTP_404_NOT_FOUND)

        self.client.force_authenticate(user=self.centre_user)
        checkout_resp = self.client.post(
            '/api/v1/payments/checkout/',
            {'payment_type': 'recruitment_service', 'recruitment_request_id': str(self.req.id)},
            format='json',
        )
        self.assertEqual(checkout_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(checkout_resp.data['amount'], '2999')
        self.assertEqual(checkout_resp.data['total_amount'], '3538.82')
        order_id = checkout_resp.data['order_id']

        webhook_body = json.dumps({
            'event': 'payment.captured',
            'payload': {'payment': {'entity': {'order_id': order_id, 'id': 'pay_wh_1'}}},
        })
        self.client.force_authenticate(user=None)
        wh1 = self.client.post('/api/v1/payments/webhook/', data=webhook_body, content_type='application/json')
        wh2 = self.client.post('/api/v1/payments/webhook/', data=webhook_body, content_type='application/json')
        self.assertEqual(wh1.status_code, status.HTTP_200_OK)
        self.assertEqual(wh2.status_code, status.HTTP_200_OK)

        self.req.refresh_from_db()
        self.assertTrue(self.req.is_paid)
        payment = PlatformPayment.objects.get(order_id=order_id)
        self.assertEqual(payment.status, 'captured')
        self.assertEqual(payment.payment_id, 'pay_wh_1')


class InvoicesAndRenewalsTestCase(APITestCase):
    def setUp(self):
        from datetime import timedelta
        from django.utils import timezone
        from .models import CentreProfile, PartnerProfile, PartnerSubscription, Vacancy

        self.centre_user = User.objects.create_user(
            username='inv-centre@theralink.in',
            email='inv-centre@theralink.in',
            password='StrongPassword123!',
        )
        self.centre = CentreProfile.objects.create(
            user=self.centre_user,
            centre_name='Lotus CDC',
            contact_person='Kavya',
            phone_number='9876511111',
            location='Chennai',
            address='Adyar, Chennai',
            is_verified=True,
            verification_status='verified',
        )
        self.vacancy = Vacancy.objects.create(
            centre=self.centre,
            title='Play Therapist',
            slug='play-therapist-inv-test',
            status='active',
            approval_status='approved',
            summary='Play therapy',
        )

        self.partner_user = User.objects.create_user(
            username='inv-partner@theralink.in',
            email='inv-partner@theralink.in',
            password='StrongPassword123!',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.partner_user,
            company_name='Bridge Partners',
            phone_number='9876522222',
            is_verified=True,
            verification_status='verified',
        )
        self.initial_expiry = timezone.now() + timedelta(days=30)
        self.partner_sub = PartnerSubscription.objects.create(
            partner=self.partner,
            is_active=True,
            start_date=timezone.now() - timedelta(days=10),
            expiry_date=self.initial_expiry,
        )

    def test_automatic_gst_invoice_and_pdf_download(self):
        self.client.force_authenticate(user=self.centre_user)

        with self.settings(RAZORPAY_KEY_ID='', RAZORPAY_KEY_SECRET=''):
            checkout = self.client.post(
                '/api/v1/payments/checkout/',
                {'payment_type': 'featured_job', 'vacancy_id': str(self.vacancy.id)},
                format='json',
            )
            self.assertEqual(checkout.status_code, status.HTTP_201_CREATED)
            order_id = checkout.data['order_id']

            verify = self.client.post(
                '/api/v1/payments/verify/',
                {
                    'razorpay_order_id': order_id,
                    'razorpay_payment_id': 'pay_local_inv_1',
                    'razorpay_signature': 'sig',
                    'customer_gstin': '29aabcu9603r1zm',
                    'billing_address': '12 MG Road, Chennai',
                },
                format='json',
            )
        self.assertEqual(verify.status_code, status.HTTP_200_OK)
        inv = verify.data['invoice']
        self.assertTrue(inv['invoice_number'].startswith('TL-INV-'))
        self.assertTrue(inv['receipt_number'].startswith('TL-RCPT-'))
        self.assertEqual(inv['customer_gstin'], '29AABCU9603R1ZM')
        self.assertEqual(inv['subtotal'], '999.00')
        self.assertEqual(inv['gst_amount'], '179.82')
        self.assertEqual(inv['total_amount'], '1178.82')

        inv_list = self.client.get('/api/v1/invoices/')
        self.assertEqual(inv_list.status_code, status.HTTP_200_OK)
        self.assertEqual(len(inv_list.data), 1)

        pdf_resp = self.client.get(f"/api/v1/invoices/{inv['id']}/download/")
        self.assertEqual(pdf_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(pdf_resp['Content-Type'], 'application/pdf')
        self.assertTrue(pdf_resp.content.startswith(b'%PDF-1.4'))

        # Non-owner cannot download another user's invoice
        self.client.force_authenticate(user=self.partner_user)
        self.assertEqual(
            self.client.get(f"/api/v1/invoices/{inv['id']}/download/").status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_partner_subscription_renewal_extends_expiry_and_creates_invoice(self):
        from datetime import timedelta

        self.client.force_authenticate(user=self.partner_user)
        with self.settings(RAZORPAY_KEY_ID='', RAZORPAY_KEY_SECRET=''):
            renew = self.client.post('/api/v1/partner/subscription/renew/', {}, format='json')
            self.assertEqual(renew.status_code, status.HTTP_201_CREATED)
            order_id = renew.data['order_id']

            verify = self.client.post(
                '/api/v1/payments/verify/',
                {
                    'razorpay_order_id': order_id,
                    'razorpay_payment_id': 'pay_local_partner_renew',
                    'razorpay_signature': 'sig',
                },
                format='json',
            )
        self.assertEqual(verify.status_code, status.HTTP_200_OK)
        self.assertIsNotNone(verify.data['invoice'])

        self.partner_sub.refresh_from_db()
        expected_min = self.initial_expiry + timedelta(days=3 * 365 - 1)
        self.assertGreater(self.partner_sub.expiry_date, expected_min)


class AdminFinanceTestCase(APITestCase):
    def setUp(self):
        from .models import (
            PartnerProfile,
            PayoutRequest,
            PlatformPayment,
            ReferralCommission,
            TherapistReferral,
        )

        self.admin = User.objects.create_user(
            username='finance-admin@theralink.in',
            email='finance-admin@theralink.in',
            password='StrongPassword123!',
            is_staff=True,
        )
        self.partner_user = User.objects.create_user(
            username='finance-partner@theralink.in',
            email='finance-partner@theralink.in',
            password='StrongPassword123!',
        )
        self.partner = PartnerProfile.objects.create(
            user=self.partner_user,
            company_name='Apex Partners',
            phone_number='9876533333',
            is_verified=True,
            verification_status='verified',
        )
        self.payment = PlatformPayment.objects.create(
            user=self.partner_user,
            partner=self.partner,
            payment_type='featured_job',
            description='Featured Boost',
            order_id='order_fin_1',
            payment_id='pay_local_fin_1',
            amount='999.00',
            gst_amount='179.82',
            total_amount='1178.82',
            status='captured',
        )
        self.ref = TherapistReferral.objects.create(
            partner=self.partner,
            candidate_name='Maya',
            candidate_email='maya@example.com',
            candidate_phone='9876544444',
            consent_confirmed=True,
            status='placed',
        )
        self.comm, _ = ReferralCommission.objects.get_or_create(
            referral=self.ref,
            defaults={'partner': self.partner, 'amount': '2500.00', 'status': 'eligible'},
        )
        self.payout = PayoutRequest.objects.create(
            partner=self.partner,
            amount='2500.00',
            payout_method='upi',
            payout_details='apex@upi',
            status='requested',
        )

    def test_revenue_overview_refund_and_double_refund_guard(self):
        self.client.force_authenticate(user=self.admin)

        overview = self.client.get('/api/v1/admin/finance/overview/')
        self.assertEqual(overview.status_code, status.HTTP_200_OK)
        self.assertEqual(overview.data['summary']['featured_jobs_revenue'], 1178.82)
        self.assertEqual(overview.data['summary']['pending_payouts'], 2500.0)

        refund1 = self.client.post(
            '/api/v1/admin/finance/refund/',
            {'source': 'platform', 'id': str(self.payment.id), 'reason': 'Duplicate'},
            format='json',
        )
        self.assertEqual(refund1.status_code, status.HTTP_200_OK)
        self.assertEqual(refund1.data['status'], 'refunded')

        # Double refund blocked
        refund2 = self.client.post(
            '/api/v1/admin/finance/refund/',
            {'source': 'platform', 'id': str(self.payment.id)},
            format='json',
        )
        self.assertEqual(refund2.status_code, status.HTTP_400_BAD_REQUEST)

        overview2 = self.client.get('/api/v1/admin/finance/overview/')
        self.assertEqual(overview2.data['summary']['featured_jobs_revenue'], 0.0)
        self.assertEqual(overview2.data['summary']['total_refunded'], 1178.82)

    def test_payout_approval_mark_paid_double_payout_guard_and_statement(self):
        self.client.force_authenticate(user=self.admin)

        approve = self.client.patch(
            f'/api/v1/admin/finance/payouts/{self.payout.id}/',
            {'action': 'approve'},
            format='json',
        )
        self.assertEqual(approve.status_code, status.HTTP_200_OK)
        self.assertEqual(approve.data['status'], 'approved')

        # Missing reference_number rejected
        bad_paid = self.client.patch(
            f'/api/v1/admin/finance/payouts/{self.payout.id}/',
            {'action': 'mark_paid'},
            format='json',
        )
        self.assertEqual(bad_paid.status_code, status.HTTP_400_BAD_REQUEST)

        paid = self.client.patch(
            f'/api/v1/admin/finance/payouts/{self.payout.id}/',
            {'action': 'mark_paid', 'reference_number': 'UTR998877'},
            format='json',
        )
        self.assertEqual(paid.status_code, status.HTTP_200_OK)
        self.assertEqual(paid.data['status'], 'paid')

        self.comm.refresh_from_db()
        self.assertEqual(self.comm.status, 'paid')

        # Double payout blocked
        double_paid = self.client.patch(
            f'/api/v1/admin/finance/payouts/{self.payout.id}/',
            {'action': 'mark_paid', 'reference_number': 'UTR000'},
            format='json',
        )
        self.assertEqual(double_paid.status_code, status.HTTP_400_BAD_REQUEST)

        stmt = self.client.get(f'/api/v1/admin/finance/payouts/{self.payout.id}/statement/')
        self.assertEqual(stmt.status_code, status.HTTP_200_OK)
        self.assertEqual(stmt['Content-Type'], 'application/pdf')
        self.assertTrue(stmt.content.startswith(b'%PDF-1.4'))

        exp = self.client.post(
            '/api/v1/admin/finance/expenses/',
            {'title': 'Cloud Hosting', 'category': 'software', 'amount': '500.00', 'expense_date': '2026-12-25'},
            format='json',
        )
        self.assertEqual(exp.status_code, status.HTTP_201_CREATED)


















