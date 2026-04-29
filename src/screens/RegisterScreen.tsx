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

/* ================= SCREEN ================= */
function RegisterScreen({navigation}: any) {
  const isDarkMode = useColorScheme() === 'dark';

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [purok, setPurok] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [toast, setToast] = useState('');

  const showToast = (message: string) => {
    setToast(message);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 1500,
        useNativeDriver: true,
      }).start();
    }, 2000);
  };

  const handleRegister = async () => {
        setLoading(true);

        const payload = {
            first_name: firstName.toUpperCase(),
            last_name: lastName.toUpperCase(),
            purok: purok,
            phone: phone,
            password: password,
        };

        try {
            const res = await fetch('https://estancia-daan-banwa.org/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(payload),
            });

            const data = await res.json();

            // ✅ SUCCESS
            if (res.ok) {
            showToast('Account created successfully!');

            setTimeout(() => {
                navigation.replace('Login');
            }, 2000);

            return;
            }

            // ❌ VALIDATION ERROR (Laravel 422)
            if (res.status === 422) {
            const firstError =
                (Object.values(data.errors || {}) as string[][])[0]?.[0];

            showToast(firstError || data.message || 'Validation error');
            return;
            }

            // ❌ OTHER ERRORS
            showToast(data.message || 'Something went wrong');

        } catch (err) {
            showToast('Network error. Check your server.');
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
            opacity: fadeAnim,
            transform: [
              {
                translateY: fadeAnim.interpolate({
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
            <Text style={styles.title}>Register</Text>
            <Text style={styles.subtitle}>
              Create your account for Barangay Daan Banwa
            </Text>
          </View>

          {/* FORM */}
          <View style={styles.form}>
            <FloatingInput label="First Name" value={firstName} onChangeText={setFirstName} />
            <FloatingInput label="Last Name" value={lastName} onChangeText={setLastName} />
            <FloatingInput label="Purok" value={purok} onChangeText={setPurok} />
            <FloatingInput label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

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
              style={[styles.button, loading && {opacity: 0.6}]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginText}>Login</Text>
            </TouchableOpacity>
          </View>

        </KeyboardAwareScrollView>
      </SafeAreaView>
    </>
  );
}

/* ================= STYLES ================= */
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

  toast: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: '#111827',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    zIndex: 999,
  },

  toastText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default RegisterScreen;