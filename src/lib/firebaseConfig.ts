/**
 * ============================================================================
 * VOSCOMO — FIREBASE CONFIGURATION
 * ============================================================================
 * Replace the placeholder strings below with your own Firebase project's
 * Web App configuration from:
 *   Firebase Console -> Project Settings -> General -> Your apps -> SDK setup
 *
 * Also make sure you have enabled:
 *   1. Authentication -> Sign-in method -> Email/Password (and added your admin user)
 *   2. Cloud Firestore -> Create database
 *   3. Firebase Storage -> Get started
 * ============================================================================
 */

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export const firebaseConfig: FirebaseWebConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

/**
 * Optional: enter your exact admin email (e.g. 'studio@voscomo.com') if you want
 * the /admin login form to reject any other email on the client before calling Auth.
 * Leave as '' to let Firebase Auth + your Firestore/Storage rules enforce admin access.
 */
export const ADMIN_EMAIL = '';
