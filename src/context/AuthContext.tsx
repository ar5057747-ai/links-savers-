import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';

const BOOTSTRAPPED_ADMIN_EMAIL = 'ar5057747@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  ownerUid: string | null;
  checkingRole: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendResetPassword: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerification: () => Promise<boolean>;
  updateAccountPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  claimOwnership: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function ensureUserProfileDoc(u: User, fallbackName?: string): Promise<void> {
  const userPath = `users/${u.uid}`;
  const ref = doc(db, 'users', u.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: u.uid,
        email: (u.email || 'user@example.com').slice(0, 160),
        displayName: (u.displayName || fallbackName || 'Member').slice(0, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [ownerUid, setOwnerUid] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  const evaluateAdminStatus = async (currentUser: User | null) => {
    if (!currentUser) {
      setOwnerUid(null);
      setIsAdmin(false);
      return;
    }

    setCheckingRole(true);
    try {
      let claimedUid: string | null = null;
      try {
        const ownerSnap = await getDoc(doc(db, 'site', 'owner'));
        if (ownerSnap.exists()) {
          claimedUid = String(ownerSnap.data().uid || '');
        }
      } catch {
        // Ignore if not readable or absent
      }
      setOwnerUid(claimedUid);

      if (!currentUser.emailVerified) {
        setIsAdmin(false);
        return;
      }

      if (currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        // Auto-claim owner record if not yet claimed
        if (!claimedUid) {
          try {
            await setDoc(doc(db, 'site', 'owner'), {
              uid: currentUser.uid,
              claimedAt: serverTimestamp(),
            });
            setOwnerUid(currentUser.uid);
          } catch {
            // Non-fatal if already claimed concurrently
          }
        }
        setIsAdmin(true);
        return;
      }

      if (claimedUid && claimedUid === currentUser.uid) {
        setIsAdmin(true);
        return;
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
        if (adminDoc.exists()) {
          setIsAdmin(true);
          return;
        }
      } catch {
        // Not in admins collection
      }

      setIsAdmin(false);
    } finally {
      setCheckingRole(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await evaluateAdminStatus(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await ensureUserProfileDoc(cred.user);
    await evaluateAdminStatus(cred.user);
  };

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const trimmedName = displayName.trim().slice(0, 80);
    if (trimmedName) {
      await updateProfile(cred.user, { displayName: trimmedName });
    }
    await sendEmailVerification(cred.user);
    await ensureUserProfileDoc(cred.user, trimmedName);
    await evaluateAdminStatus(cred.user);
  };

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    await ensureUserProfileDoc(cred.user);
    await evaluateAdminStatus(cred.user);
  };

  const sendResetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) throw new Error('You must be signed in first.');
    await sendEmailVerification(auth.currentUser);
  };

  const refreshVerification = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const refreshed = auth.currentUser;
    setUser({ ...refreshed } as User);
    await evaluateAdminStatus(refreshed);
    return refreshed.emailVerified;
  };

  const updateAccountPassword = async (currentPassword: string, newPassword: string) => {
    const current = auth.currentUser;
    if (!current || !current.email) {
      throw new Error('No email-based account is currently signed in.');
    }
    const usesPassword = current.providerData.some((p) => p.providerId === 'password');
    if (!usesPassword) {
      throw new Error('Password changes are managed by your Google account.');
    }
    const credential = EmailAuthProvider.credential(current.email, currentPassword);
    await reauthenticateWithCredential(current, credential);
    await updatePassword(current, newPassword);
  };

  const claimOwnership = async () => {
    const current = auth.currentUser;
    if (!current) throw new Error('Sign in required.');
    if (!current.emailVerified) throw new Error('Verify your email before claiming site ownership.');
    const path = 'site/owner';
    try {
      await setDoc(doc(db, 'site', 'owner'), {
        uid: current.uid,
        claimedAt: serverTimestamp(),
      });
      setOwnerUid(current.uid);
      setIsAdmin(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setOwnerUid(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        ownerUid,
        checkingRole,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        sendResetPassword,
        resendVerificationEmail,
        refreshVerification,
        updateAccountPassword,
        claimOwnership,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider.');
  return ctx;
}
