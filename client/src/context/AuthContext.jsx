import { createContext, useContext, useEffect, useState } from 'react';
import { api, json } from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user,setUser] = useState(null), [loading,setLoading] = useState(true);
  useEffect(() => { api('/auth/me').then(x=>setUser(x.user)).catch(()=>setUser(null)).finally(()=>setLoading(false)); },[]);
  const login = async credentials => { const result=await api('/auth/login',json(credentials)); setUser(result.user); };
  const logout = async () => { try { await api('/auth/logout',{method:'POST'}); } finally { setUser(null); } };
  return <AuthContext.Provider value={{user,loading,login,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
