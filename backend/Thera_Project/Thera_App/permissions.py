from rest_framework.permissions import BasePermission
from .models import PartnerProfile, TherapistProfile, CentreProfile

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


