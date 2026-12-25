from rest_framework.permissions import BasePermission
from .models import PartnerProfile, TherapistProfile, CentreProfile, InternalRecruiterProfile

class IsSubscribedPartner(BasePermission):
    """
    Allows access only to authenticated users who have a PartnerProfile
    and an active subscription.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        try:
            partner = request.user.partner_profile
            # Check if they have an active subscription
            return hasattr(partner, 'subscription') and partner.subscription.is_active
        except (AttributeError, PartnerProfile.DoesNotExist):
            return False


class IsVerifiedTherapist(BasePermission):
    """
    Allows access only to authenticated users with a verified TherapistProfile.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        try:
            therapist = request.user.therapist_profile
            return bool(therapist.is_verified)
        except (AttributeError, TherapistProfile.DoesNotExist):
            return False


class IsCentreUser(BasePermission):
    """
    Allows access only to authenticated users who have a CentreProfile.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        try:
            _ = request.user.centre_profile
            return True
        except (AttributeError, CentreProfile.DoesNotExist):
            return False


class IsVerifiedCentre(BasePermission):
    """
    Allows access only to authenticated users with a verified CentreProfile.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        try:
            centre = request.user.centre_profile
            return bool(centre.is_verified)
        except (AttributeError, CentreProfile.DoesNotExist):
            return False


class IsSuperUser(BasePermission):
    """
    Allows access only to authenticated super-admin users.
    """
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
            and request.user.is_superuser
        )


ADMIN_PERMISSION_FLAGS = (
    'can_manage_cms',
    'can_manage_support',
    'can_manage_crm',
    'can_manage_vacancies',
    'can_verify_users',
    'can_view_logs',
)


def get_admin_permissions(user):
    if not user or not user.is_authenticated or not user.is_staff:
        return {flag: False for flag in ADMIN_PERMISSION_FLAGS}
    if user.is_superuser:
        return {flag: True for flag in ADMIN_PERMISSION_FLAGS}
    recruiter = InternalRecruiterProfile.objects.filter(user=user).first()
    if recruiter is None:
        return {flag: True for flag in ADMIN_PERMISSION_FLAGS}
    return {flag: bool(getattr(recruiter, flag, False)) for flag in ADMIN_PERMISSION_FLAGS}


class _BaseAdminFlagPermission(BasePermission):
    required_flag = ''

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated or not request.user.is_staff:
            return False
        perms = get_admin_permissions(request.user)
        return bool(perms.get(self.required_flag, False))


class CanManageCMS(_BaseAdminFlagPermission):
    required_flag = 'can_manage_cms'


class CanManageSupport(_BaseAdminFlagPermission):
    required_flag = 'can_manage_support'


class CanManageCRM(_BaseAdminFlagPermission):
    required_flag = 'can_manage_crm'


class CanManageVacancies(_BaseAdminFlagPermission):
    required_flag = 'can_manage_vacancies'


class CanVerifyUsers(_BaseAdminFlagPermission):
    required_flag = 'can_verify_users'


class CanViewActivityLogs(_BaseAdminFlagPermission):
    required_flag = 'can_view_logs'


