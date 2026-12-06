import { createContext, useContext } from "react";

// A shared "box" that holds the logged-in user for the whole app
export const AuthContext = createContext(null);

// Shortcut so any page can write: const { user, login } = useAuth();
export const useAuth = () => useContext(AuthContext);
