import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

/**
 * ProtectedAdminRoute — Guards all /admin/* routes except /admin/login.
 * If not authenticated, redirects to /admin/login with the original path
 * saved in location.state so we can redirect back after login.
 */
export default function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, isLoading } = useAdminAuth();
  const location = useLocation();

  // Show nothing while restoring session from localStorage
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-2 border-[#E9EDE5] border-t-[#303B24] animate-spin mx-auto mb-3" />
          <span className="font-serif text-lg tracking-widest text-[#252821]">MEHFIL</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
