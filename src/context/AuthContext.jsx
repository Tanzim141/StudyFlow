import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  reload,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isInstitutionalEmail = (email) =>
    typeof email === "string" && email.trim().toLowerCase().endsWith(".ac.bd");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const register = async (fullName, email, password) => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      throw new Error("Please enter your full name.");
    }
    if (!isInstitutionalEmail(cleanEmail)) {
      throw new Error("Only institutional .ac.bd email addresses are allowed.");
    }

    const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(credential.user, { displayName: cleanName });
    await sendEmailVerification(credential.user);
    setUser({ ...credential.user, displayName: cleanName });
    return credential.user;
  };

  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isInstitutionalEmail(cleanEmail)) {
      throw new Error("Only institutional .ac.bd email addresses are allowed.");
    }
    const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
    await reload(credential.user);
    if (!credential.user.emailVerified) {
      await sendEmailVerification(credential.user);
      throw new Error(
        "Email not verified yet. A new verification link has been sent to your .ac.bd inbox."
      );
    }
    setUser({ ...credential.user });
    return credential.user;
  };

  const resetPassword = async (email) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isInstitutionalEmail(cleanEmail)) {
      throw new Error("Please enter your institutional .ac.bd email address first.");
    }
    await sendPasswordResetEmail(auth, cleanEmail);
  };

  const resendVerification = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const refreshVerificationStatus = async () => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    setUser({ ...auth.currentUser });
    return auth.currentUser.emailVerified;
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const isVerifiedStudent = Boolean(
    user && isInstitutionalEmail(user.email) && user.emailVerified
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isVerifiedStudent,
        isInstitutionalEmail,
        register,
        login,
        resetPassword,
        logout,
        resendVerification,
        refreshVerificationStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}