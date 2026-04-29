import React, {useEffect} from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import messaging from '@react-native-firebase/messaging';
import {Alert} from 'react-native';

function App() {
  useEffect(() => {
    requestNotificationPermission();

    // Foreground (app open)
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      Alert.alert(
        remoteMessage.notification?.title || 'Alert',
        remoteMessage.notification?.body || '',
      );
    });

    // App opened from background
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('Opened from background:', remoteMessage);
    });

    // App opened from killed state
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('Opened from quit state:', remoteMessage);
        }
      });

    return unsubscribe;
  }, []);

  const requestNotificationPermission = async () => {
    try {
      const authStatus = await messaging().requestPermission();

      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('✅ Notification permission granted');
      }
    } catch (error) {
      console.log('❌ Notification permission error:', error);
    }
  };

  return <AppNavigator />;
}

export default App;