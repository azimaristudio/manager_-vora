import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-6 h-6 text-[#F4F4F5] animate-spin" />
        <p className="text-xs text-zinc-400 tracking-wide">
          Verificando sessão...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
