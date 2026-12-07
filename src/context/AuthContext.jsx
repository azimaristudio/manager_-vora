import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext({
  user: null,
  userProfile: null,
  authLoading: true,
  logout: async () => {},
  updateLocalUserProfile: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    let activeRequestId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const requestId = ++activeRequestId;

      if (!currentUser) {
        if (!isMounted) return;
        setUser(null);
        setUserProfile(null);
        setAuthLoading(false);
        return;
      }

      const baseUser = {
        uid: currentUser.uid,
        email: currentUser.email || '',
        displayName: currentUser.displayName || '',
        photoURL: currentUser.photoURL || '',
      };

      let profileData = {};
      try {
        const userSnap = await getDoc(doc(db, 'users', currentUser.uid));
        if (userSnap.exists()) {
          profileData = userSnap.data() || {};
        }
      } catch (err) {
        console.warn('[Auth] Não foi possível carregar perfil estendido:', err);
      }

      if (!isMounted || requestId !== activeRequestId) return;

      const mergedUser = {
        ...profileData,
        ...baseUser,
        displayName: profileData.displayName || baseUser.displayName || '',
        photoURL: profileData.photoURL || baseUser.photoURL || '',
        email: baseUser.email || profileData.email || '',
      };

      setUserProfile(profileData);
      setUser(mergedUser);
      setAuthLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  const updateLocalUserProfile = (patch = {}) => {
    setUserProfile((prev) => ({ ...(prev || {}), ...patch }));
    setUser((prev) =>
      prev
        ? {
            ...prev,
            ...patch,
          }
        : prev
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        authLoading,
        logout,
        updateLocalUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
