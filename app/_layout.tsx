import "react-native-url-polyfill/auto";
import { supabase } from "@/shared/api/supabase";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { TamaguiProvider } from "tamagui";
import config from "../tamagui.config";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

function useMounted() {
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);
  return mounted;
}

function RootLayoutNav() {
  const [initializing, setInitializing] = useState(true);
  const mounted = useMounted();

  const redirect = useCallback((path: string) => {
    setTimeout(() => { if (mounted.current) router.replace(path as any); }, 0);
  }, [mounted]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (mounted.current) {
        setInitializing(false);
        redirect("/(auth)/login");
      }
    }, 5000);

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted.current) return;
      clearTimeout(timeout);
      setInitializing(false);
      if (session) {
        redirect("/(tabs)");
      } else {
        redirect("/(auth)/login");
      }
    }).catch(() => {
      if (!mounted.current) return;
      clearTimeout(timeout);
      setInitializing(false);
      redirect("/(auth)/login");
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted.current) return;
      if (event === "SIGNED_IN" && session) {
        redirect("/(tabs)");
      } else if (event === "SIGNED_OUT") {
        redirect("/(auth)/login");
      }
    });

    return () => {
      clearTimeout(timeout);
      authListener.subscription.unsubscribe();
    };
  }, [redirect]);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#ffffff" }}>
        <ActivityIndicator size="large" color="#001F3F" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "fade",
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <TamaguiProvider config={config} defaultTheme="light">
          <GestureHandlerRootView style={{ flex: 1 }}>
            <RootLayoutNav />
          </GestureHandlerRootView>
        </TamaguiProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}