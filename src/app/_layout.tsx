import { Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { useColorScheme, View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { ThemeProvider, DarkTheme, DefaultTheme } from '@react-navigation/native';

import { getDatabase } from '@/services/database';
import { Colors } from '@/constants/theme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    getDatabase()
      .then(() => setDbReady(true))
      .catch((err) => {
        console.error('Database initialization error:', err);
        setDbReady(true);
      });
  }, []);

  if (!dbReady) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ThemeProvider value={theme}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.backgroundElement,
            borderTopColor: colors.cardBorder,
            height: 64,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Tarama',
            tabBarIcon: ({ size, focused }) => (
              <Text style={{ fontSize: size, opacity: focused ? 1 : 0.6 }}>📷</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="add-product"
          options={{
            title: 'Ürün Ekle',
            tabBarIcon: ({ size, focused }) => (
              <Text style={{ fontSize: size, opacity: focused ? 1 : 0.6 }}>➕</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="products"
          options={{
            title: 'Ürünler',
            tabBarIcon: ({ size, focused }) => (
              <Text style={{ fontSize: size, opacity: focused ? 1 : 0.6 }}>📦</Text>
            ),
          }}
        />
      </Tabs>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
