
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  Linking,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { changeLanguage } from "@/i18n/index";


import Snowfall from "@/components/Snowfall";

import { useGameAudio } from "@/audio/AudioProvider";

import { useState } from "react";

import { useTheme } from "@/theme/useTheme";

export default function WelcomeScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();

  const handlePlay = async () => {
    try {
      const saved = await AsyncStorage.getItem(
        "Woodoro_highest_level"
      );
  
      const savedLevel = saved ? Number(saved) : 1;
  
      const level =
        Number.isFinite(savedLevel) &&
        savedLevel >= 1
          ? Math.min(savedLevel, 100)
          : 1;
  
      router.push({
        pathname: "/game",
        params: {
          level: String(level),
          replay: "false",
        },
      });
    } catch (error) {
      console.log("Error loading game progress:", error);
  
      router.push({
        pathname: "/game",
        params: {
          level: "1",
          replay: "false",
        },
      });
    }
  };

  // const [showThemeOptions, setShowThemeOptions] = useState(false);

  const shareGame = async () => {
    try {
      await Share.share({
        message: `${t("shareMessage")}\n\n${t("shareLink")}\nhttps://play.google.com/store/apps/details?id=com.Woodoro.app`,
      });
    } catch (error) {
      console.error("Грешка при споделяне:", error);
    }
  };
  

  const [showSettings, setShowSettings] =
  useState(false);

const [showThemeOptions, setShowThemeOptions] =
  useState(false);

const [showLanguageOptions, setShowLanguageOptions] =
  useState(false);

  const {
    colors,
    themeMode,
    setThemeMode,
  } = useTheme();

  
  const {
    soundEnabled,
    musicEnabled,
    setSoundEnabled,
    setMusicEnabled,
  } = useGameAudio();



  return (
    <ImageBackground
    source={colors.backgroundImage}
    style={styles.container}
    resizeMode="cover"
  >
     <ScrollView
      contentContainerStyle={styles.homeScrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>
  <Text style={{ color: colors.text }}>Wood</Text>
  <Text style={{ color: "#65000B" }}>Oro</Text>
</Text>

      <Text
        style={[
          styles.subtitle,
          {
            color: colors.primary,
          },
        ]}
      >
        {t("game")}
      </Text>

      <Text
        style={[
          styles.welcome,
          {
            color: colors.text,
          },
        ]}
      >
        {t("welcome")}
      </Text>

      <Text
        style={[
          styles.description,
          {
            color: colors.textSecondary,
          },
        ]}
      >
        {t("ready")}
      </Text>

      <TouchableOpacity
        style={[
          styles.playButton,
          {
            backgroundColor: colors.primary,
          },
        ]}
        // onPress={() => router.push("/game")}
        onPress={handlePlay}
      >
        <Text style={styles.playText}>
          {t("play")}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.levelButton,
          {
            borderColor: colors.primary,
            backgroundColor: colors.card,
          },
        ]}
        onPress={() =>
          router.push("/levelsScreen")
        }
      >
        <Text
          style={[
            styles.levelText,
            {
              color: colors.primary,
            },
          ]}
        >
          {t("levels.chooseLevel")}
        </Text>
      </TouchableOpacity>

      {/* THEME */}

      {/* <TouchableOpacity
        style={[
          styles.levelButton,
          {
            borderColor: colors.primary,
            backgroundColor: colors.card,
          },
        ]}
        onPress={() => router.push("/training")}
      >
        <Text
          style={[
            styles.levelText,
            {
              color: colors.primary,
            },
          ]}
        >
           {t("training.title")}
        </Text>
      </TouchableOpacity> */}




<TouchableOpacity
  onPress={() => setShowSettings(true)}
  style={[
    styles.settingsButton,
    {
      backgroundColor: colors.card,
      borderColor: colors.border,
    },
  ]}
>
  <Text
    style={[
      styles.settingsButtonText,
      {
        color: colors.text,
      },
    ]}
  >
    ⚙ {t("settings.title")}
  </Text>
</TouchableOpacity>

<Modal
  visible={showSettings}
  transparent
  animationType="fade"
  onRequestClose={() =>
    setShowSettings(false)
  }
>
  <View style={styles.modalOverlay}>
    <View
      style={[
        styles.settingsModal,
        {
          backgroundColor: colors.card,
        },
      ]}
    >
      <ScrollView
  showsVerticalScrollIndicator={false}
  contentContainerStyle={styles.settingsScrollContent}
>
      <Text
        style={[
          styles.settingsTitle,
          {
            color: colors.text,
          },
        ]}
      >
        ⚙ {t("settings.title")}
      </Text>

      {/* THEME */}

      <TouchableOpacity
        onPress={() =>
          setShowThemeOptions(
            (value) => !value
          )
        }
        style={[
          styles.settingsItem,
          {
            borderColor: colors.border,
          },
        ]}
      >
        <Text
          style={[
            styles.settingsItemText,
            {
              color: colors.text,
            },
          ]}
        >
          🎨 {t("theme.choose")}
        </Text>
      </TouchableOpacity>

      
{showThemeOptions && (
  <View
    style={[
      styles.optionsBox,
      {
        backgroundColor: colors.surface,
        borderColor: colors.border,
      },
    ]}
  >
    <TouchableOpacity
      onPress={() => {
        setThemeMode("light");
        setShowThemeOptions(false);
      }}
      style={styles.option}
    >
      <View style={styles.optionRow}>
        <Text
          style={[
            styles.optionText,
            { color: colors.text },
          ]}
        >
          ☀ {t("theme.light")}
        </Text>

        {themeMode === "light" && (
          <Text style={[styles.checkmark, { color: colors.primary }]}>
            ✓
          </Text>
        )}
      </View>
    </TouchableOpacity>

    <TouchableOpacity
      onPress={() => {
        setThemeMode("dark");
        setShowThemeOptions(false);
      }}
      style={styles.option}
    >
      <View style={styles.optionRow}>
        <Text
          style={[
            styles.optionText,
            { color: colors.text },
          ]}
        >
          ☾ {t("theme.dark")}
        </Text>

        {themeMode === "dark" && (
          <Text style={[styles.checkmark, { color: colors.primary }]}>
            ✓
          </Text>
        )}
      </View>
    </TouchableOpacity>

    <TouchableOpacity
      onPress={() => {
        setThemeMode("system");
        setShowThemeOptions(false);
      }}
      style={styles.option}
    >
      <View style={styles.optionRow}>
        <Text
          style={[
            styles.optionText,
            { color: colors.text },
          ]}
        >
          ⚙ {t("theme.system")}
        </Text>

        {themeMode === "system" && (
          <Text style={[styles.checkmark, { color: colors.primary }]}>
            ✓
          </Text>
        )}
      </View>
    </TouchableOpacity>
  </View>
)}


      {/* LANGUAGE */}

      <TouchableOpacity
        onPress={() =>
          setShowLanguageOptions(
            (value) => !value
          )
        }
        style={[
          styles.settingsItem,
          {
            borderColor: colors.border,
          },
        ]}
      >
        <Text
          style={[
            styles.settingsItemText,
            {
              color: colors.text,
            },
          ]}
        >
          🌐 {t("language.choose")}
        </Text>
      </TouchableOpacity>

      
{showLanguageOptions && (
  <View
    style={[
      styles.optionsBox,
      {
        backgroundColor: colors.surface,
        borderColor: colors.border,
      },
    ]}
  >
    <TouchableOpacity
      onPress={() => {
        changeLanguage("bg");
        setShowLanguageOptions(false);
      }}
      style={styles.option}
    >
      <View style={styles.optionRow}>
        <Text
          style={[
            styles.optionText,
            { color: colors.text },
          ]}
        >
          🇧🇬 Български
        </Text>

        {i18n.language.startsWith("bg") && (
          <Text
            style={[
              styles.checkmark,
              { color: colors.primary },
            ]}
          >
            ✓
          </Text>
        )}
      </View>
    </TouchableOpacity>

    <TouchableOpacity
      onPress={() => {
        changeLanguage("en");
        setShowLanguageOptions(false);
      }}
      style={styles.option}
    >
      <View style={styles.optionRow}>
        <Text
          style={[
            styles.optionText,
            { color: colors.text },
          ]}
        >
          🇬🇧 English
        </Text>

        {i18n.language.startsWith("en") && (
          <Text
            style={[
              styles.checkmark,
              { color: colors.primary },
            ]}
          >
            ✓
          </Text>
        )}
      </View>
    </TouchableOpacity>
  </View>
)}


   

   {/* AUDIO */}

<TouchableOpacity
  onPress={() =>
    setSoundEnabled(!soundEnabled)
  }
  style={[
    styles.settingsItem,
    {
      borderColor: colors.border,
    },
  ]}
>
  <View style={styles.audioRow}>
    <Text
      style={[
        styles.settingsItemText,
        {
          color: colors.text,
        },
      ]}
    >
      🔊 {t("settings.sound")}
    </Text>

    <Text
      style={[
        styles.audioStatus,
        {
          color: soundEnabled
            ? colors.primary
            : colors.textSecondary,
        },
      ]}
    >
      {soundEnabled
        ? t("settings.on")
        : t("settings.off")}
    </Text>
  </View>
</TouchableOpacity>

<TouchableOpacity
  onPress={() =>
    setMusicEnabled(!musicEnabled)
  }
  style={[
    styles.settingsItem,
    {
      borderColor: colors.border,
    },
  ]}
>
  <View style={styles.audioRow}>
    <Text
      style={[
        styles.settingsItemText,
        {
          color: colors.text,
        },
      ]}
    >
      🎵 {t("settings.music")}
    </Text>

    <Text
      style={[
        styles.audioStatus,
        {
          color: musicEnabled
            ? colors.primary
            : colors.textSecondary,
        },
      ]}
    >
      {musicEnabled
        ? t("settings.on")
        : t("settings.off")}
    </Text>
  </View>
</TouchableOpacity>

     
{/* PRIVACY */}

<TouchableOpacity
  onPress={() =>
    Linking.openURL(
      "https://iviave.github.io/WoodOro/woodoro-privacy-policy.html"
    )
  }
  style={[
    styles.settingsItem,
    {
      borderColor: colors.border,
    },
  ]}
>
  <Text
    style={[
      styles.settingsItemText,
      {
        color: colors.text,
      },
    ]}
  >
    🔒 {t("settings.privacy")}
  </Text>

  <Text
    style={[
      styles.settingsDescription,
      {
        color: colors.textSecondary,
      },
    ]}
  >
    {t("settings.privacyDescription")}
  </Text>
</TouchableOpacity>





{/* OTHER APPS */}

<Text
  style={[
    styles.otherAppsTitle,
    {
      color: colors.text,
    },
  ]}
>
  {t("settings.otherApps")}
</Text>

{/* WEATHER ANYWHERE */}

<TouchableOpacity
  onPress={() =>
    Linking.openURL(
      "https://play.google.com/store/apps/details?id=com.iviave.hotspotWeather"
    )
  }
  style={[
    styles.settingsItem,
    {
      borderColor: colors.border,
    },
  ]}
>
  <Text
    style={[
      styles.settingsItemText,
      {
        color: colors.text,
      },
    ]}
  >
    🌤️ {t("settings.weatherAnywhere")}
  </Text>

  <Text
    style={[
      styles.settingsDescription,
      {
        color: colors.textSecondary,
      },
    ]}
  >
    {t("settings.weatherAnywhereDescription")}
  </Text>

  <Text
    style={[
      styles.appLink,
      {
        color: colors.primary,
      },
    ]}
  >
    {t("settings.openGooglePlay")}
  </Text>
</TouchableOpacity>

{/* BAGROO */}

<TouchableOpacity
  onPress={() =>
    Linking.openURL(
      "https://play.google.com/store/apps/details?id=com.bagroo.app"
    )
  }
  style={[
    styles.settingsItem,
    {
      borderColor: colors.border,
    },
  ]}
>
  <Text
    style={[
      styles.settingsItemText,
      {
        color: colors.text,
      },
    ]}
  >
    📋 {t("settings.bagroo")}
  </Text>

  <Text
    style={[
      styles.settingsDescription,
      {
        color: colors.textSecondary,
      },
    ]}
  >
    {t("settings.bagrooDescription")}
  </Text>

  <Text
    style={[
      styles.appLink,
      {
        color: colors.primary,
      },
    ]}
  >
    {t("settings.openGooglePlay")}
  </Text>
</TouchableOpacity>


{/* DUVORO */}

<TouchableOpacity
  onPress={() =>
    Linking.openURL(
      "https://play.google.com/store/apps/details?id=com.duvoro.app"
    )
  }
  style={[
    styles.settingsItem,
    {
      borderColor: colors.border,
    },
  ]}
>
  <Text
    style={[
      styles.settingsItemText,
      {
        color: colors.text,
      },
    ]}
  >
    🧩 DuvOro
  </Text>

  <Text
    style={[
      styles.settingsDescription,
      {
        color: colors.textSecondary,
      },
    ]}
  >
    IQ puzzle game
  </Text>

  <Text
    style={[
      styles.appLink,
      {
        color: colors.primary,
      },
    ]}
  >
    {t("settings.openGooglePlay")}
  </Text>
</TouchableOpacity>



<TouchableOpacity
  style={[
    styles.levelButton,
    {
      borderColor: colors.primary,
      backgroundColor: colors.card,
    },
  ]}
  onPress={shareGame}
>
  <Text
    style={[
      styles.levelText,
      { color: colors.primary },
    ]}
  >
   📤 {t("shareGame")}
  </Text>
</TouchableOpacity>


{/* RATE GAME */}

<TouchableOpacity
  onPress={() =>
    Linking.openURL(
      "https://play.google.com/store/apps/details?id=com.Woodoro.app"
    )
  }
  style={[
    styles.settingsItem,
    {
      borderColor: colors.border,
    },
  ]}
>
  <Text
    style={[
      styles.settingsItemText,
      {
        color: colors.text,
      },
    ]}
  >
    ⭐ {t("settings.rateGame")}
  </Text>

  <Text
    style={[
      styles.settingsDescription,
      {
        color: colors.textSecondary,
      },
    ]}
  >
    {t("settings.rateGameDescription")}
  </Text>
</TouchableOpacity>


      {/* CLOSE */}

      <TouchableOpacity
        onPress={() => {
          setShowSettings(false);
          setShowThemeOptions(false);
          setShowLanguageOptions(false);
        }}
        style={[
          styles.closeButton,
          {
            backgroundColor: colors.primary,
          },
        ]}
      >
        <Text
          style={[
            styles.closeButtonText,
            {
              color: colors.white,
            },
          ]}
        >
          {t("close")}
        </Text>
      </TouchableOpacity>
    </ScrollView>
    </View>
  </View>
</Modal>
</ScrollView>
<Snowfall />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },


  homeScrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    paddingBottom: 40,
  },
  settingsDescription: {
    marginTop: 5,
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  
  appLink: {
    marginTop: 7,
    fontSize: 13,
    fontWeight: "800",
  },

  audioRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  
  audioStatus: {
    fontSize: 14,
    fontWeight: "800",
  },

  settingsButton: {
    marginTop: 18,
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 14,
    borderWidth: 1,
  },
  
  settingsButtonText: {
    fontSize: 15,
    fontWeight: "800",
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    paddingBottom: 50,
  },
  
  settingsModal: {
    width: "88%",
    borderRadius: 24,
    padding: 22,
  },
  
  settingsTitle: {
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 18,
  },
  
  settingsItem: {
    width: "100%",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 9,
  },
  
  settingsItemText: {
    fontSize: 16,
    fontWeight: "700",
  },
  
  optionsBox: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 5,
    overflow: "hidden",
  },
  
  option: {
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  
  optionText: {
    fontSize: 15,
    fontWeight: "700",
  },
  
  closeButton: {
    marginTop: 18,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  
  closeButtonText: {
    fontSize: 16,
    fontWeight: "800",
  },

  languageContainer: {
    marginTop: 12,
    alignItems: "center",
  },
  
  languageButton: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  
  languageButtonText: {
    fontSize: 14,
    fontWeight: "800",
  },

  title: {
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: 4,
  },

  subtitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 8,
    marginTop: -8,
  },

  welcome: {
    fontSize: 26,
    fontWeight: "700",
    marginTop: 60,
  },

  description: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 12,
  },

  playButton: {
    marginTop: 40,
    paddingVertical: 16,
    paddingHorizontal: 60,
    borderRadius: 16,
  },

  playText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },

  otherAppsTitle: {
    marginTop: 18,
    marginBottom: 2,
    fontSize: 17,
    fontWeight: "900",
  },

  settingsScrollContent: {
    paddingBottom: 4,
  },

  levelButton: {
    marginTop: 14,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 16,
    borderWidth: 2,
  },

  levelText: {
    fontSize: 15,
    fontWeight: "800",
  },

  themeContainer: {
    marginTop: 28,
    alignItems: "center",
  },

  themeButton: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },

  themeButtonText: {
    fontSize: 14,
    fontWeight: "800",
  },

  themeOptions: {
    marginTop: 6,
    width: 150,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },

  themeOption: {
    paddingVertical: 11,
    paddingHorizontal: 15,
    alignItems: "center",
  },

  themeOptionText: {
    fontSize: 14,
    fontWeight: "700",
  },

  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  
  checkmark: {
    fontSize: 20,
    fontWeight: "900",
    marginLeft: 12,
  },
});