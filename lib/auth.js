import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from './firebase';
import { createUserDocument, getUserByUID } from './database';

/**
 * Register a new user
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} name - User's full name
 * @param {string} role - User role ('customer' or 'admin')
 * @returns {Promise<Object>} - User object
 */
export const registerUser = async (email, password, name, role = 'customer') => {
  try {
    // Create auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // Create user document in Firestore
    await createUserDocument(uid, { email, name, role });

    return {
      uid,
      email,
      name,
      role,
    };
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - User and role data
 */
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // Get user data from Firestore
    const userData = await getUserByUID(uid);

    return {
      uid,
      email: userCredential.user.email,
      role: userData?.role || 'customer',
      name: userData?.name || 'User',
    };
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

/**
 * Logout current user
 * @returns {Promise<void>}
 */
export const logoutUser = async () => {
  try {
    await signOut(auth);
    console.log('User logged out');
  } catch (error) {
    console.error('Error logging out:', error);
    throw error;
  }
};

/**
 * Get current user
 * @returns {Promise<Object>} - Current user data or null
 */
export const getCurrentUser = () => {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userData = await getUserByUID(user.uid);
        resolve({
          uid: user.uid,
          email: user.email,
          role: userData?.role || 'customer',
          name: userData?.name || 'User',
        });
      } else {
        resolve(null);
      }
      unsubscribe();
    }, reject);
  });
};

/**
 * Check if user is admin
 * @returns {Promise<boolean>}
 */
export const isUserAdmin = async () => {
  try {
    const user = await getCurrentUser();
    return user?.role === 'admin';
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};
