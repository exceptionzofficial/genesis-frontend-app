import React from 'react';
import { View, StyleSheet, Image, StatusBar } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { Colors } from '../theme/colors';

const Header = ({ title, subtitle, rightAction, variant = 'small', welcome }) => {
  const insets = useSafeAreaInsets();
  const isLarge = variant === 'large';

  return (
    <View style={[styles.outerContainer, { paddingTop: insets.top }]}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <LinearGradient 
        colors={['#6A1B9A', '#4A148C', '#311B92']} 
        start={{ x: 0, y: 0 }} 
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
          <View style={[styles.left, isLarge && styles.leftLarge]}>
            <View style={[styles.logoBg, isLarge && styles.logoBgLarge]}>
              <Image 
                source={require('../assets/logo.png')} 
                style={[styles.logo, isLarge && styles.logoLarge]} 
                resizeMode="contain"
              />
            </View>
            <View style={styles.textBlock}>
              {isLarge && welcome && (
                <Text variant="labelLarge" style={styles.welcomeText}>{welcome}</Text>
              )}
              <Text variant="titleMedium" style={[styles.title, isLarge && styles.titleLarge]}>
                {title || 'Genesis'}
              </Text>
              {subtitle && <Text variant="labelSmall" style={[styles.subtitle, isLarge && styles.subtitleLarge]}>{subtitle}</Text>}
            </View>
          </View>
        {rightAction && <View style={styles.right}>{rightAction}</View>}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    backgroundColor: '#6A1B9A',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  textBlock: {
    flexShrink: 1,
    justifyContent: 'center',
  },
  leftLarge: {
    gap: 18,
  },
  logoBgLarge: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    elevation: 5,
  },
  logoLarge: {
    width: 44,
    height: 44,
  },
  titleLarge: {
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
  },
  subtitleLarge: {
    fontSize: 12,
    marginTop: 4,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  welcomeText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: -2,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  right: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoBg: {
    padding: 6,
    backgroundColor: '#fff',
    borderRadius: 14,
    elevation: 3,
  },
  logo: {
    width: 32,
    height: 32,
  },
  title: {
    fontWeight: '900',
    color: '#fff',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2,
  },
});

export default Header;
