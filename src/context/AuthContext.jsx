import { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // using dummy timeout since firebase config is dummy
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 500);

    // If using real firebase:
    // const unsubscribe = onAuthStateChanged(auth, user => {
    //   setCurrentUser(user);
    //   setLoading(false);
    // });
    // return unsubscribe;
    
    return () => clearTimeout(timeout);
  }, []);

  // For testing UI purposes easily, uncomment below to simulate logged in state:
  // useEffect(() => setCurrentUser({ uid: "123", email: "test@example.com" }), []);

  const value = {
    currentUser,
    setCurrentUser
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
