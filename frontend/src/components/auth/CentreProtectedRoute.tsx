import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { checkCentreAuth } from '../../api/centres';

interface CentreProtectedRouteProps {
  children: ReactNode;
}

export function CentreProtectedRoute({ children }: CentreProtectedRouteProps): ReactNode {
  const token = localStorage.getItem('theralink_centre_token');
  const [loading, setLoading] = useState(Boolean(token));
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    checkCentreAuth()
      .then((res) => {
        if (!cancelled) {
          setIsAuthorized(Boolean(res.success));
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
    return <Navigate to="/centre/login" replace />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-accent-teal animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to="/centre/login" replace />;
  }

  return <>{children}</>;
}
