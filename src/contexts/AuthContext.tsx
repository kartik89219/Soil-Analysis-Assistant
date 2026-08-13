import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, Profile } from '../lib/supabase';

type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  clearAllData: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_MODE = true; // Set to true for offline testing

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (MOCK_MODE) {
      // Check localStorage for mock user
      const mockUserStr = localStorage.getItem('mock_user');
      if (mockUserStr) {
        try {
          const mockUser = JSON.parse(mockUserStr);
          setUser(mockUser);
          const mockProfileStr = localStorage.getItem('mock_profile');
          if (mockProfileStr) {
            setProfile(JSON.parse(mockProfileStr));
          }
        } catch (e) {
          console.log('No stored mock user');
        }
      }
      setLoading(false);
    } else {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          loadProfile(session.user.id);
        } else {
          setLoading(false);
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        (async () => {
          setUser(session?.user ?? null);
          if (session?.user) {
            await loadProfile(session.user.id);
          } else {
            setProfile(null);
            setLoading(false);
          }
        })();
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (MOCK_MODE) {
      // Mock signup
      const mockUser: User = {
        id: 'mock-' + Date.now(),
        email,
        user_metadata: { full_name: fullName },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
        app_metadata: { provider: 'mock' }
      } as User;

      const mockProfile: Profile = {
        id: 'profile-' + Date.now(),
        user_id: mockUser.id,
        full_name: fullName,
        phone: null,
        preferred_language: 'English',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      localStorage.setItem('mock_user', JSON.stringify(mockUser));
      localStorage.setItem('mock_profile', JSON.stringify(mockProfile));

      setUser(mockUser);
      setProfile(mockProfile);
      console.log('✅ Mock signup successful:', email);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error('Signup error:', error);
        throw new Error(error.message || 'Failed to sign up. Please try again.');
      }

      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').insert({
          user_id: data.user.id,
          full_name: fullName,
          preferred_language: 'English',
        });

        if (profileError) {
          console.error('Profile creation error:', profileError);
          throw new Error('Account created but profile setup failed. Please contact support.');
        }
      }
    } catch (error: any) {
      console.error('Full signup error:', error);
      throw new Error(error?.message || 'Network error. Please check your connection.');
    }
  };

  const signIn = async (email: string, password: string) => {
    if (MOCK_MODE) {
      // Mock signin - accept any email/password combination
      const mockUser: User = {
        id: 'mock-' + email.replace(/\./g, '-'),
        email,
        user_metadata: { email },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
        app_metadata: { provider: 'mock' }
      } as User;

      const mockProfile: Profile = {
        id: 'profile-' + email,
        user_id: mockUser.id,
        full_name: email.split('@')[0],
        phone: null,
        preferred_language: 'English',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      localStorage.setItem('mock_user', JSON.stringify(mockUser));
      localStorage.setItem('mock_profile', JSON.stringify(mockProfile));

      setUser(mockUser);
      setProfile(mockProfile);
      console.log('✅ Mock signin successful:', email);
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        throw new Error(error.message || 'Failed to sign in. Please check your credentials.');
      }
    } catch (error: any) {
      console.error('Full signin error:', error);
      throw new Error(error?.message || 'Network error. Please check your connection.');
    }
  };

  const signOut = async () => {
    if (MOCK_MODE) {
      localStorage.removeItem('mock_user');
      localStorage.removeItem('mock_profile');
      setUser(null);
      setProfile(null);
      console.log('✅ Mock signout successful');
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const clearAllData = async () => {
    try {
      // Sign out from Supabase
      await supabase.auth.signOut();
      
      // Clear local state
      setUser(null);
      setProfile(null);
      
      // Clear browser storage
      localStorage.clear();
      sessionStorage.clear();
      
      console.log('All login data cleared successfully');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return;

    const { error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('user_id', user.id);

    if (error) throw error;

    await loadProfile(user.id);
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, signUp, signIn, signOut, updateProfile, clearAllData }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
