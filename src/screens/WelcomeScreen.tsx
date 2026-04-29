import React from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

function WelcomeScreen({navigation}: any) {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.topSection}>
            <Text style={styles.welcome}>Welcome</Text>
            <Text style={styles.title}>Barangay Daan Banwa</Text>
            <Text style={styles.subtitle}>Estancia, Iloilo</Text>

            <Text style={styles.description}>
              Barangay Daan Banwa is a vibrant and growing community in
              Estancia, Iloilo, known for its rich local culture, resilient
              people, and strong sense of unity. This barangay serves as a home
              to families who value progress, cooperation, and community-driven
              development.
            </Text>
          </View>

          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('Login')}>
              <Text style={styles.buttonText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: '#fff'},
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 40,
    backgroundColor: '#fff',
  },
  topSection: {marginTop: 60},
  welcome: {
    fontSize: 18,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 8,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#374151',
    marginBottom: 24,
  },
  description: {
    fontSize: 16,
    lineHeight: 26,
    color: '#4B5563',
    textAlign: 'justify',
  },
  bottomSection: {marginBottom: 40},
  button: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WelcomeScreen;