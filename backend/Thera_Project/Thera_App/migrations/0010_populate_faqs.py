from django.db import migrations


INITIAL_FAQS = [
    {
        'category': 'therapists',
        'question': 'How does TheraLink verify my clinical credentials?',
        'answer': 'Our team checks active therapy licenses, certifications, and clinical references before matching you with clinics, schools, or families.',
        'display_order': 1,
    },
    {
        'category': 'therapists',
        'question': 'Is joining the TheraLink therapist talent pool free?',
        'answer': 'Yes. Therapists can apply and join our verified placement network at no cost.',
        'display_order': 2,
    },
    {
        'category': 'centres',
        'question': 'Which therapy specialisations can Child Development Centres hire through TheraLink?',
        'answer': 'We coordinate speech-language pathologists, occupational therapists, physical therapists, and behavioral specialists.',
        'display_order': 1,
    },
    {
        'category': 'centres',
        'question': 'How quickly can a centre review pre-screened candidates?',
        'answer': 'Once you share your staffing requirements, our coordinators shortlist verified clinicians aligned with your schedule and caseload.',
        'display_order': 2,
    },
    {
        'category': 'partners',
        'question': 'What is included in the Recruitment Partner Plan?',
        'answer': 'Approved partners receive 3-year portal access to browse pre-screened therapist profiles and submit direct match requests.',
        'display_order': 1,
    },
    {
        'category': 'partners',
        'question': 'How do Referral Partners request a candidate match?',
        'answer': 'Sign in to your Partner Dashboard, filter available clinicians by role or location, and submit a match request with placement notes.',
        'display_order': 2,
    },
]


def populate_faqs(apps, schema_editor):
    FAQ = apps.get_model('Thera_App', 'FAQ')
    for item in INITIAL_FAQS:
        FAQ.objects.get_or_create(
            category=item['category'],
            question=item['question'],
            defaults={
                'answer': item['answer'],
                'display_order': item['display_order'],
                'is_published': True,
            },
        )


def remove_faqs(apps, schema_editor):
    FAQ = apps.get_model('Thera_App', 'FAQ')
    questions = [item['question'] for item in INITIAL_FAQS]
    FAQ.objects.filter(question__in=questions).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('Thera_App', '0009_blogarticle_faq'),
    ]

    operations = [
        migrations.RunPython(populate_faqs, remove_faqs),
    ]
