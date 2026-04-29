import React, {useState, useRef} from 'react';
import {
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  Animated,
} from 'react-native';

import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';

function ResetPasswordScreen({navigation, route}: any) {
  const {phone} = route.params;

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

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

  const handleReset = async () => {
    if (!password || !confirm) {
        showToast('Fill all fields');
        return;
    }

    if (password !== confirm) {
        showToast('Password not match');
        return;
    }

    setLoading(true);

    try {
        const res = await fetch('https://estancia-daan-banwa.org/api/reset-password', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        body: JSON.stringify({
            reset_token: route.params.reset_token, // ✅ REQUIRED
            password,
        }),
        });

        const data = await res.json();

        if (!res.ok) {
        showToast(data.message || 'Failed');
        return;
        }

        showToast('Password updated');

        setTimeout(() => {
        navigation.replace('Login');
        }, 1000);

    } catch (err) {
        console.log(err);
        showToast('Network error');
    } finally {
        setLoading(false);
    }
    };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>

      {/* TOAST */}
      <Animated.View style={[styles.toast, {opacity: toastAnim}]}>
        <Text style={styles.toastText}>{toast}</Text>
      </Animated.View>

      <KeyboardAwareScrollView
        contentContainerStyle={styles.container}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={40}
      >

        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>Phone: {phone}</Text>

        {/* NEW PASSWORD */}
        <View style={styles.inputBox}>
          <TextInput
            placeholder="New Password"
            secureTextEntry={!showPass}
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />

          <TouchableOpacity onPress={() => setShowPass(!showPass)}>
            <Text style={styles.show}>
              {showPass ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* CONFIRM PASSWORD */}
        <View style={styles.inputBox}>
          <TextInput
            placeholder="Confirm Password"
            secureTextEntry={!showConfirm}
            value={confirm}
            onChangeText={setConfirm}
            style={styles.input}
          />

          <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
            <Text style={styles.show}>
              {showConfirm ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* BUTTON */}
        <TouchableOpacity
          onPress={handleReset}
          style={[styles.btn, loading && {opacity: 0.6}]}
          disabled={loading}
        >
          <Text style={{color: '#fff'}}>
            {loading ? 'Updating...' : 'Reset Password'}
          </Text>
        </TouchableOpacity>

      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

export default ResetPasswordScreen;

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 5,
  },

  subtitle: {
    color: '#6B7280',
    marginBottom: 20,
  },

  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
  },

  input: {
    flex: 1,
    padding: 12,
  },

  show: {
    fontWeight: '600',
    color: '#111827',
    marginLeft: 10,
  },

  btn: {
    backgroundColor: '#111827',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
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