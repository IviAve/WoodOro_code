
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/theme/useTheme";

export default function AppHeader() {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      style={{
        backgroundColor: colors.background,
      }}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
          },
        ]}
      >
        <View style={styles.logoContainer}>
          <View style={styles.nameRow}>
            <Text
              style={[
                styles.appName,
                {
                  color: colors.text,
                },
              ]}
            >
              Du
            </Text>

            <Text
              style={[
                styles.appName,
                {
                  color: colors.primary,
                },
              ]}
            >
              Voro
            </Text>
          </View>

          <Text
            style={[
              styles.tagline,
              {
                color: colors.textSecondary,
              },
            ]}
          >
            Ever Funny
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 72,
    justifyContent: "center",
    alignItems: "center",
  },

  logoContainer: {
    alignItems: "center",
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  appName: {
    fontSize: 27,
    fontWeight: "800",
    lineHeight: 30,
  },

  tagline: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 3,
    letterSpacing: 0.2,
  },
});

