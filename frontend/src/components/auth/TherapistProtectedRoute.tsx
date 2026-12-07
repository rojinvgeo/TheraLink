import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { checkTherapistAuth } from '../../api/therapists';

interface TherapistProtectedRouteProps {
  children: ReactNode;
}

export function TherapistProtectedRoute({ children }: TherapistProtectedRouteProps): ReactNode {
  const token = localStorage.getItem('theralink_therapist_token');
  const [loading, setLoading] = useState(Boolean(token));
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    checkTherapistAuth()
      .then((res) => {
        if (!cancelled) {
          setIsAuthorized(Boolean(res.success && res.is_verified));
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsAuthorized(false);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!token) {
    return <Navigate to="/therapist/login" replace />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-accent-purple animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) {
    const email = localStorage.getItem('theralink_therapist_email') || '';
    return <Navigate to="/therapist/register" state={{ needsVerification: true, email }} replace />;
  }

  return <>{children}</>;
}
