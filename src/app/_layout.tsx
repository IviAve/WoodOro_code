import { AudioProvider } from "@/audio/AudioProvider";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { useTheme } from "@/theme/useTheme";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

// import {
//   loadInterstitialAd,
//   loadRewardedAd,
// } from "@/ads/AdService";


//  import { useEffect } from "react";

function AppContent() {
  const { isDark } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />

      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </>
  );
}

export default function RootLayout() {
  // useEffect(() => {
  //   loadRewardedAd();
  //   loadInterstitialAd();
  // }, []);

  return (
    <ThemeProvider>
      <AudioProvider>
        <AppContent />
      </AudioProvider>
    </ThemeProvider>
  );
}