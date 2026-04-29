import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';

import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import messaging from '@react-native-firebase/messaging';

const {width} = Dimensions.get('window');

function DashboardScreen({navigation, route}: any) {
  const insets = useSafeAreaInsets();

  const user = route?.params?.user; // IMPORTANT FIX

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(3); // example badge

  const slideAnim = useRef(new Animated.Value(-width)).current;

  /* ================= DRAWER ================= */
  const openMenu = () => {
    setMenuOpen(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };

  const closeMenu = () => {
    Animated.timing(slideAnim, {
      toValue: -width,
      duration: 220,
      useNativeDriver: true,
    }).start(() => setMenuOpen(false));
  };

  const logout = () => {
    closeMenu();
    navigation.replace('Login');
  };

  /* ================= FCM TOKEN ================= */
  useEffect(() => {
    registerFCM();
  }, []);

  const registerFCM = async () => {
    try {
      const authStatus = await messaging().requestPermission();

      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) return;

      const token = await messaging().getToken();

      console.log('FCM TOKEN:', token);

      await fetch('https://estancia-daan-banwa.org/api/save-fcm-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user?.id,
          token: token,
        }),
      });
    } catch (err) {
      console.log('FCM error:', err);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* HEADER */}
      <View style={[styles.header, {paddingTop: insets.top / 2}]}>
        {/* HAMBURGER */}
        <TouchableOpacity onPress={openMenu} style={styles.iconBtn}>
          <Text style={styles.icon}>☰</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Dashboard</Text>

        {/* NOTIFICATION */}
        <TouchableOpacity style={styles.iconBtn}>
          <Text style={styles.icon}>🔔</Text>

          {notifCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{notifCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* CONTENT */}
      <View style={styles.content}>
        <Text style={styles.welcome}>Welcome 👋</Text>
        <Text style={styles.sub}>
          {user?.first_name || 'User'} - Barangay Daan Banwa
        </Text>
      </View>

      {/* OVERLAY */}
      {menuOpen && (
        <TouchableOpacity style={styles.overlay} onPress={closeMenu} />
      )}

      {/* DRAWER */}
      <Animated.View
        style={[
          styles.drawer,
          {transform: [{translateX: slideAnim}]},
        ]}
      >
        <Text style={styles.drawerTitle}>Menu</Text>

        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemText}>Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemText}>Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={logout}>
          <Text style={[styles.itemText, {color: 'red'}]}>
            Logout
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },

  header: {
    height: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },

  iconBtn: {
    padding: 8,
  },

  icon: {
    fontSize: 22,
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },

  badge: {
    position: 'absolute',
    right: 2,
    top: 2,
    backgroundColor: 'red',
    borderRadius: 10,
    paddingHorizontal: 5,
    minWidth: 16,
    alignItems: 'center',
  },

  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  welcome: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
  },

  sub: {
    marginTop: 6,
    color: '#6B7280',
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },

  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: width * 0.6,
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingHorizontal: 20,
    elevation: 10,
  },

  drawerTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
  },

  item: {
    paddingVertical: 14,
  },

  itemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
});

export default DashboardScreen;