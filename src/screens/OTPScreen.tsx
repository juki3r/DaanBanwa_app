import React, {useState, useRef, useEffect} from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

function OtpScreen({navigation, route}: any) {
  const {phone, mode} = route.params;

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [toast, setToast] = useState('');

  let intervalRef = useRef<any>(null);

  /* ================= TOAST ================= */
  const showToast = (msg: string) => {
    setToast(msg);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, 2000);
  };

  /* ================= START TIMER ================= */
  const startTimer = (sec = 60) => {
    setTimer(sec);
    setCanResend(false);

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    startTimer(200);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  /* ================= VERIFY OTP ================= */
  const verifyOtp = async () => {
    if (otp.length !== 6) {
      showToast('Enter 6-digit OTP');
      return;
    }

    setLoading(true);

    try {
      const endpoint =
        mode === 'reset'
          ? 'https://estancia-daan-banwa.org/api/verify-reset-otp'
          : 'https://estancia-daan-banwa.org/api/verify-otp';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({phone, otp}),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || 'Invalid OTP');
        return;
      }

      showToast('OTP verified');

      setTimeout(() => {
        if (mode === 'reset') {
          navigation.replace('ResetPassword', {
            phone,
            reset_token: data.reset_token,
          });
        } else {
            navigation.replace('Dashboard', {
              user: data.user,
          });
        }
      }, 1000);
    } catch (err) {
      showToast('Network error');
    } finally {
      setLoading(false);
    }
  };

  /* ================= RESEND OTP ================= */
  const resendOtp = async () => {
    if (!canResend) return;

    try {
      const endpoint =
        mode === 'reset'
          ? 'https://estancia-daan-banwa.org/api/send-forgot-otp'
          : 'https://estancia-daan-banwa.org/api/send-otp';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({phone}),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || 'Failed to resend OTP');
        return;
      }

      showToast('OTP resent');

      startTimer(200);
    } catch (err) {
      showToast('Network error');
    }
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
      <StatusBar barStyle="dark-content" />

      {/* TOAST */}
      <Animated.View style={[styles.toast, {opacity: fadeAnim}]}>
        <Text style={styles.toastText}>{toast}</Text>
      </Animated.View>

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.box}>
            <Text style={styles.title}>OTP Verification</Text>

            <Text style={styles.subtitle}>
              Enter OTP sent to {phone}
            </Text>

            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
              placeholder="Enter 6-digit OTP"
              placeholderTextColor="#9CA3AF"
            />

            {/* VERIFY */}
            <TouchableOpacity
              style={styles.button}
              onPress={verifyOtp}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Verifying...' : 'Verify OTP'}
              </Text>
            </TouchableOpacity>

            {/* TIMER */}
            <Text style={styles.timerText}>
              {canResend
                ? "Didn't receive OTP?"
                : `Resend available in ${timer}s`}
            </Text>

            {/* RESEND */}
            <TouchableOpacity onPress={resendOtp} disabled={!canResend}>
              <Text
                style={[
                  styles.resendText,
                  !canResend && {opacity: 0.4},
                ]}
              >
                Resend OTP
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default OtpScreen;

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  box: {
    padding: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },

  subtitle: {
    color: '#6B7280',
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    fontSize: 18,
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 6,
    color: '#111827',
  },

  button: {
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },

  timerText: {
    marginTop: 20,
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 13,
  },

  resendText: {
    marginTop: 8,
    textAlign: 'center',
    color: '#111827',
    fontWeight: '600',
  },

  toast: {
    position: 'absolute',
    top: 60,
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