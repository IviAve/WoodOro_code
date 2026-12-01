import "@/i18n";

import { useTranslation } from "react-i18next";
import { ImageBackground, StyleSheet, Text } from "react-native";

import { useTheme } from "@/theme/useTheme";

export default function HomeScreen() {
  const { t } = useTranslation();

  const { colors } = useTheme();


  return (
    <ImageBackground
    source={colors.backgroundImage}
    style={styles.container}
    resizeMode="cover"
  >
      <Text style={styles.title}>Woodoro</Text>

      <Text style={styles.subtitle}>Game</Text>

      <Text style={styles.welcome}>
        {t("welcome")}
      </Text>

      <Text style={styles.description}>
        {t("ready")}
      </Text>
   </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F5",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  title: {
    fontSize: 52,
    fontWeight: "900",
    color: "#263238",
    letterSpacing: 4,
  },

  subtitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#4CAF50",
    letterSpacing: 8,
    marginTop: -8,
  },

  welcome: {
    fontSize: 26,
    fontWeight: "700",
    color: "#263238",
    marginTop: 60,
  },

  description: {
    fontSize: 16,
    color: "#718096",
    textAlign: "center",
    marginTop: 12,
  },
});