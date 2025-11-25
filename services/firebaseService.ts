
// This file is deprecated.
// Firebase authentication has been removed in favor of a custom secure login system.
// Keeping the file structure to prevent import errors during the transition, but exporting dummy functions.

export const signInWithGoogle = async () => {
  console.warn("Google Sign-In is disabled.");
  return null;
};

export const logout = async () => {
  console.log("Logged out.");
};

export const subscribeToAuthChanges = (callback: any) => {
  return () => {};
};

export const auth = null;
