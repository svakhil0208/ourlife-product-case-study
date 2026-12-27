
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Screen = 'auth' | 'household';

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error
  ) {
    return String(error.message);
  }

  return 'An unexpected error occurred. Please try again.';
}

export default function EntryScreen() {
  const [screen, setScreen] = useState<Screen>('auth');
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [householdName, setHouseholdName] = useState('OurLife Home');
  const [invitationToken, setInvitationToken] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Check whether the user is already signed in
  // and belongs to a household.
  async function loadUser() {
    setLoading(true);

    try {
      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const user = sessionData.session?.user;

      if (!user) {
        setScreen('auth');
        return;
      }

      const { data, error } = await supabase
        .from('household_members')
        .select('household_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (data?.household_id) {
        router.replace('/(tabs)');
      } else {
        setScreen('household');
      }
    } catch (error: unknown) {
      console.log('OURLIFE LOAD ERROR:', error);

      Alert.alert(
        'Unable to load OurLife',
        getErrorMessage(error)
      );

      setScreen('auth');
    } finally {
      setLoading(false);
    }
  }

  // Restore the session when the app opens.
  useEffect(() => {
    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setScreen('auth');
        setPassword('');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Sign in or create an account.
  async function handleAuth() {
    if (!email.trim() || !password.trim()) {
      Alert.alert(
        'Missing details',
        'Enter your email address and password.'
      );
      return;
    }

    if (!isLogin && !name.trim()) {
      Alert.alert(
        'Missing name',
        'Please enter your name.'
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Password too short',
        'Your password must have at least 6 characters.'
      );
      return;
    }

    setSaving(true);

    try {
      if (isLogin) {
        const { error } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (error) {
          throw error;
        }

        await loadUser();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim(),
            },
          },
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          setScreen('household');
          Alert.alert(
            'Account created',
            'Welcome to OurLife! Now create your household.'
          );
        } else {
          setIsLogin(true);

          Alert.alert(
            'Account created',
            'Please check your email and confirm your account before signing in.'
          );
        }
      }
    } catch (error: unknown) {
      console.log('OURLIFE AUTH ERROR:', error);

      Alert.alert(
        isLogin ? 'Sign in failed' : 'Account creation failed',
        getErrorMessage(error)
      );
    } finally {
      setSaving(false);
    }
  }

  // Create the household for the signed-in user.
  async function createHousehold() {
    if (!householdName.trim()) {
      Alert.alert(
        'Missing name',
        'Please enter a household name.'
      );
      return;
    }

    setSaving(true);

    try {
      const { data, error } = await supabase.rpc(
        'create_household',
        {
          household_name: householdName.trim(),
        }
      );

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error(
          'Household creation returned no ID. Please try again.'
        );
      }

      Alert.alert(
        'Welcome home!',
        'Your OurLife household is ready.'
      );

      router.replace('/(tabs)');
    } catch (error: unknown) {
      console.log('OURLIFE HOUSEHOLD ERROR:', error);

      Alert.alert(
        'Could not create household',
        getErrorMessage(error)
      );
    } finally {
      setSaving(false);
    }
  }

  async function acceptInvitation() {
    if (!invitationToken.trim()) {
      Alert.alert('Invitation code needed', 'Enter the invitation code from your household member.');
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.rpc('accept_household_invitation', { invitation_token: invitationToken.trim() });
      if (error) throw error;
      router.replace('/(tabs)');
    } catch (error: unknown) {
      Alert.alert('Could not accept invitation', getErrorMessage(error));
    } finally { setSaving(false); }
  }

  // Initial loading screen.
  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color="#FFFFFF"
        />
        <Text style={styles.muted}>
          Preparing your space...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandSection}>
          <Text style={styles.logo}>OurLife</Text>

          <Text style={styles.tagline}>
            Your shared life, together.
          </Text>
        </View>

        {screen === 'auth' ? (
          <>
            <Text style={styles.heading}>
              {isLogin
                ? 'Welcome back.'
                : 'Build your life together.'}
            </Text>

            <Text style={styles.description}>
              One space for your money, health, habits and plans.
            </Text>

            {!isLogin && (
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="#777780"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="Email address"
              placeholderTextColor="#777780"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#777780"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={[
                styles.primaryButton,
                saving && styles.disabledButton,
              ]}
              onPress={handleAuth}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#101114" />
              ) : (
                <Text style={styles.primaryText}>
                  {isLogin ? 'Sign In' : 'Create Account'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIsLogin(!isLogin)}
              style={styles.switchButton}
              disabled={saving}
            >
              <Text style={styles.switchText}>
                {isLogin
                  ? 'New to OurLife? Create an account'
                  : 'Already have an account? Sign in'}
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.heading}>
              Create your home.
            </Text>

            <Text style={styles.description}>
              A shared space for you and Krishna to manage
              life together.
            </Text>

            <Text style={styles.fieldLabel}>
              HOUSEHOLD NAME
            </Text>

            <TextInput
              style={styles.input}
              value={householdName}
              onChangeText={setHouseholdName}
              placeholder="Enter household name"
              placeholderTextColor="#777780"
            />

            <TouchableOpacity
              style={[
                styles.primaryButton,
                saving && styles.disabledButton,
              ]}
              onPress={createHousehold}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#101114" />
              ) : (
                <Text style={styles.primaryText}>
                  Create Household
                </Text>
              )}
            </TouchableOpacity>

            <Text style={[styles.fieldLabel, { marginTop: 28 }]}>JOIN AN EXISTING HOUSEHOLD</Text>
            <TextInput
              style={styles.input}
              value={invitationToken}
              onChangeText={setInvitationToken}
              placeholder="Paste invitation code"
              placeholderTextColor="#777780"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity style={[styles.primaryButton, saving && styles.disabledButton]} onPress={acceptInvitation} disabled={saving}>
              <Text style={styles.primaryText}>Accept Invitation</Text>
            </TouchableOpacity>
          </>
        )}

        <Text style={styles.footer}>
          OURLIFE · YOUR SPACE TO GROW
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101114',
  },

  loading: {
    flex: 1,
    backgroundColor: '#101114',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 65,
    paddingBottom: 35,
  },

  brandSection: {
    marginBottom: 75,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: -1.8,
  },

  tagline: {
    color: '#A0A0A8',
    fontSize: 14,
    marginTop: 8,
  },

  heading: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '600',
    letterSpacing: -0.7,
  },

  description: {
    color: '#A0A0A8',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 28,
  },

  fieldLabel: {
    color: '#9999A3',
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 12,
  },

  input: {
    backgroundColor: '#1B1C21',
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#303138',
    borderRadius: 14,
    padding: 18,
    fontSize: 15,
    marginBottom: 14,
  },

  primaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  disabledButton: {
    opacity: 0.65,
  },

  primaryText: {
    color: '#101114',
    fontSize: 15,
    fontWeight: '700',
  },

  switchButton: {
    alignItems: 'center',
    marginTop: 25,
  },

  switchText: {
    color: '#C5C5CC',
    fontSize: 13,
  },

  muted: {
    color: '#A0A0A8',
    fontSize: 13,
  },

  footer: {
    color: '#62636C',
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 65,
  },
});
