import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { demoSignIn, demoSignUp, demoUpdateProfile } from '../lib/dataService';

const DEMO_SESSION_KEY = 'carcare_demo_session';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      if (isSupabaseConfigured) {
        const { data } = await supabase.auth.getSession();
        const sessionUser = data?.session?.user || null;
        if (mounted) {
          setUser(sessionUser);
          if (sessionUser) await loadSupabaseProfile(sessionUser.id);
          setLoading(false);
        }

        const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
          const nextUser = session?.user || null;
          setUser(nextUser);
          if (nextUser) {
            await loadSupabaseProfile(nextUser.id);
          } else {
            setProfile(null);
          }
        });

        return () => listener.subscription.unsubscribe();
      } else {
        try {
          const saved = localStorage.getItem(DEMO_SESSION_KEY);
          if (saved && mounted) {
            const parsed = JSON.parse(saved);
            setUser({ id: parsed.id, email: parsed.email });
            setProfile(parsed);
          }
        } catch {
          // ignore
        }
        if (mounted) setLoading(false);
      }
    }

    initAuth();
    return () => {
      mounted = false;
    };
  }, []);

  async function loadSupabaseProfile(userId) {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
  }

  async function signIn(email, password) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data?.user) await loadSupabaseProfile(data.user.id);
      return data;
    }
    const prof = demoSignIn(email, password);
    setUser({ id: prof.id, email: prof.email });
    setProfile(prof);
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(prof));
    return prof;
  }

  async function signUp({ email, password, full_name, phone, role = 'customer' }) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name, phone, role },
        },
      });
      if (error) throw error;
      if (data?.user) await loadSupabaseProfile(data.user.id);
      return data;
    }
    const prof = demoSignUp({ email, password, full_name, phone, role });
    setUser({ id: prof.id, email: prof.email });
    setProfile(prof);
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(prof));
    return prof;
  }

  async function signOut() {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setUser(null);
    setProfile(null);
  }

  async function updateProfile(updates) {
    if (!user) return null;
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select()
        .single();
      if (error) throw error;
      setProfile(data);
      return data;
    }
    const updated = demoUpdateProfile(user.id, updates);
    if (updated) {
      setProfile(updated);
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(updated));
    }
    return updated;
  }

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, isAdmin, signIn, signUp, signOut, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
