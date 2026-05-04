import { auth, googleProvider } from "./firebase";
import { signInWithPopup, signOut } from "firebase/auth";

// Fungsi untuk Login
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Gagal Login:", error.message);
    return null;
  }
};

// Fungsi untuk Logout
export const logout = () => signOut(auth);