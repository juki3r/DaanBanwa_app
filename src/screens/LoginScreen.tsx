import React, {useRef, useState} from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
  Animated,
  Platform,
} from 'react-native';

import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';

/* ================= FLOATING INPUT ================= */
const FloatingInput = ({
  label,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  rightIcon,
}: any) => {
  const [isFocused, setIsFocused] = useState(false);
  const animated = useRef(new Animated.Value(value ? 1 : 0)).current;

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(animated, {
      toValue: 1,
      duration: 150,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (!value) {
      Animated.timing(animated, {
        toValue: 0,
        duration: 150,
        useNativeDriver: false,
      }).start();
    }
  };

  return (
    <View style={styles.floatContainer}>
      <Animated.Text
        style={[
          styles.floatLabel,
          {
            top: animated.interpolate({
              inputRange: [0, 1],
              outputRange: [10, -8],
            }),
            fontSize: animated.interpolate({
              inputRange: [0, 1],
              outputRange: [16, 12],
            }),
            color: isFocused ? '#111827' : '#9CA3AF',
          },
        ]}>
        {label}
      </Animated.Text>

      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TextInput
          style={styles.floatInput}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        {rightIcon}
      </View>
    </View>
  );
};

/* ================= LOGIN SCREEN ================= */
function LoginScreen({navigation}: any) {
  const isDarkMode = useColorScheme() === 'dark';

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const toastAnim = useRef(new Animated.Value(0)).current;
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);

    Animated.timing(toastAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, 2000);
  };

  const handleLogin = async () => {
    if (!phone || !password) {
      showToast('Please fill all fields');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('https://estancia-daan-banwa.org/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          phone,
          password,
        }),
      });

      const data = await res.json();

      // ❌ invalid login
      if (!res.ok) {
        showToast(data.message || 'Login failed');
        return;
      }

      // ✅ success login
      showToast(data.message || 'Login successful');

      setTimeout(() => {
        if (data.phone_verified) {
          navigation.replace('Dashboard', {
            user: data.user,
          });
        } else {
          navigation.replace('Otp', {
            phone: phone,
            token: data.token,
          });
        }
      }, 1200);

    } catch (err) {
      showToast('Network error. Check server.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!phone) {
      showToast('Enter your phone number first');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('https://estancia-daan-banwa.org/api/send-forgot-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || 'Failed to send OTP');
        return;
      }

      showToast('OTP sent to your phone');

      setTimeout(() => {
        navigation.navigate('Otp', {
          phone,
          mode: 'reset', // IMPORTANT FLAG
        });
      }, 1000);

    } catch (err) {
      showToast('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* TOAST */}
      <Animated.View
        style={[
          styles.toast,
          {
            opacity: toastAnim,
            transform: [
              {
                translateY: toastAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0],
                }),
              },
            ],
          },
        ]}>
        <Text style={styles.toastText}>{toast}</Text>
      </Animated.View>

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAwareScrollView
          enableOnAndroid
          keyboardShouldPersistTaps="handled"
          extraScrollHeight={20}
          contentContainerStyle={styles.container}>

          {/* HEADER */}
          <View style={styles.topSection}>
            <Text style={styles.title}>Login</Text>
            <Text style={styles.subtitle}>
              Welcome back to Barangay Daan Banwa
            </Text>
          </View>

          {/* FORM */}
          <View style={styles.form}>
            <FloatingInput
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <FloatingInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              rightIcon={
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Text style={styles.showText}>
                    {showPassword ? 'Hide' : 'Show'}
                  </Text>
                </TouchableOpacity>
              }
            />
            <TouchableOpacity
              style={styles.forgot}
              onPress={handleForgotPassword}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, loading && {opacity: 0.6}]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Logging in...' : 'Login'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don’t have an account? </Text>

            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.loginText}>Register</Text>
            </TouchableOpacity>
          </View>

        </KeyboardAwareScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: Platform.OS === 'android' ? 80 : 40,
    justifyContent: 'center',
  },

  topSection: {
    marginBottom: 30,
  },

  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#111827',
  },

  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 8,
  },

  form: {
    marginTop: 20,
  },

  floatContainer: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 6,
    marginBottom: 12,
    backgroundColor: '#F9FAFB',
  },

  floatLabel: {
    position: 'absolute',
    left: 14,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 4,
  },

  floatInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 6,
  },

  showText: {
    fontWeight: '600',
    color: '#111827',
    marginRight: 10,
  },

  button: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },

  footerText: {
    color: '#6B7280',
  },

  loginText: {
    fontWeight: '600',
    color: '#111827',
  },

  forgot: {
    alignSelf: 'flex-end',
    marginTop: 2,
    paddingHorizontal: 4,
    marginBottom: 10,
  },

  forgotText: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
  },

  /* ================= TOAST ================= */
  toast: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: '#111827',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    zIndex: 999,
    elevation: 10,
  },

  toastText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default LoginScreen;