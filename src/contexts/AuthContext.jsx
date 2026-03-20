import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [profile, setProfile] = useState(null);
  const [role,    setRole]    = useState('user');
  const [loading, setLoading] = useState(true);

  // Get the profile with the UID
  const fetchProfile = async (userId) => {
    const { data } = await supabase
      .from('accessibility_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    setProfile(data);
  };

  // Get the profile role with UID
  const fetchRole = async (userId) => {
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();
    setRole(data?.role || 'user');
  };

  useEffect(() => {
    // Check for existing session on page load
    supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          fetchProfile(session.user.id);
          fetchRole(session.user.id);
        }
        setLoading(false)
    });

    // Listen for login/logout changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchProfile(session.user.id);
          fetchRole(session.user.id);
        } else {
          setProfile(null);
          setRole('user');
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email, password) => {
    const { error } = await supabase.auth.signUp({ email, password });
    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  // Update preferences and context state
  const updateProfile = async (updates) => {
    if (!user) return { error: 'No user logged in' };
 
    const { error } = await supabase
      .from('accessibility_preferences')
      .upsert(
        { user_id: user.id, ...updates },
        { onConflict: 'user_id' }
      );
 
    if (!error) {
      // Update context immediately
      setProfile(prev => ({ ...prev, ...updates }));
    }
 
    return { error };
  };

  return (
    <AuthContext.Provider value={{ user, profile, role, loading, signIn, signUp, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext)
export { AuthContext };