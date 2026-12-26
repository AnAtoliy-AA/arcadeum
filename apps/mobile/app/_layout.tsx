import React, { useCallback, useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
  useRouter,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AppHeader } from '@/components/ui/AppHeader';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAppName } from '@/hooks/useAppName';
import { SessionTokensProvider } from '@/stores/sessionTokens';
import { SettingsProvider } from '@/stores/settings';
import { ErrorToastProvider } from '@/components/ui/ErrorToastProvider';
import { useTranslation } from '@/lib/i18n';
import { PendingRequestNotice } from '@/components/ui/PendingRequestNotice';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useIsTV } from '@/hooks/useTVFocus';
import { useRematchDeepLink } from '@/hooks/useRematchDeepLink';
import { AgePromptHost } from '@/features/age-gate/ui/AgePromptHost';

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [queryClient] = useState(() => new QueryClient());

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <SessionTokensProvider>
          <SettingsProvider>
            <ErrorToastProvider>
              <NavigationRoot />
            </ErrorToastProvider>
          </SettingsProvider>
        </SessionTokensProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

function NavigationRoot() {
  const { isDarkLike } = useColorScheme();
  const { t } = useTranslation();
  const router = useRouter();
  const appName = useAppName();
  const isTV = useIsTV();
  useRematchDeepLink();

  useEffect(() => {
    if (isTV) {
      router.replace('/(tv)/home');
    }
  }, [isTV, router]);

  const getTitleForRoute = useCallback(
    (routeName: string): string => {
      switch (routeName) {
        case 'index':
          return t('navigation.welcomeTitle');
        case 'auth':
          return t('navigation.authTitle');
        case 'auth/callback':
          return t('navigation.authCallbackTitle');
        case 'chat':
          return t('navigation.chatTitle');
        case 'settings':
          return t('navigation.settingsTitle');
        case 'payment':
          return t('navigation.paymentTitle');
        case 'support':
          return t('navigation.supportTitle');
        case 'wallet':
          return t('navigation.walletTitle');
        case 'games/create':
          return t('navigation.gameCreateTitle');
        case 'games/[id]':
          return t('navigation.gameDetailsTitle');
        case 'games/rooms/[id]':
          return t('navigation.gameRoomTitle');
        case '+not-found':
          return t('navigation.notFoundTitle');
        default:
          if (routeName.startsWith('games/rooms/')) {
            return t('navigation.gameRoomTitle');
          }
          if (routeName.startsWith('games/')) {
            return t('navigation.gamesTitle');
          }
          if (routeName.startsWith('chat/')) {
            return t('navigation.chatTitle');
          }
          return appName;
      }
    },
    [appName, t],
  );

  return (
    <ThemeProvider value={isDarkLike ? DarkTheme : DefaultTheme}>
      <>
        <Stack
          screenOptions={({ route, navigation }) => {
            if (route.name === '(tabs)' || route.name === '(tv)') {
              return { headerShown: false };
            }

            const canGoBack = navigation.canGoBack();
            const title = getTitleForRoute(route.name);
            const isSettingsRoute = route.name === 'settings';
            const handleSettingsToggle = () => {
              if (isSettingsRoute) {
                if (canGoBack) {
                  navigation.goBack();
                } else {
                  router.replace('/');
                }
                return;
              }
              navigation.navigate('settings');
            };

            return {
              header: () => (
                <AppHeader
                  title={title}
                  canGoBack={canGoBack}
                  onBack={canGoBack ? () => navigation.goBack() : undefined}
                  onSettingsPress={handleSettingsToggle}
                  settingsActive={isSettingsRoute}
                />
              ),
            };
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="auth/callback" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(tv)" />
          <Stack.Screen name="chat" />
          <Stack.Screen name="games/create" />
          <Stack.Screen name="games/[id]" />
          <Stack.Screen name="games/rooms/[id]" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="payment" />
          <Stack.Screen name="support" />
          <Stack.Screen name="licenses" />
          <Stack.Screen name="wallet" />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style={isDarkLike ? 'light' : 'dark'} />
        <PendingRequestNotice />
        <AgePromptHost />
      </>
    </ThemeProvider>
  );
}
