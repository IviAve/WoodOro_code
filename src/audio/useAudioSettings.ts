import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

const SOUND_ENABLED_KEY = "Woodoro_sound_enabled";
const MUSIC_ENABLED_KEY = "Woodoro_music_enabled";

export function useAudioSettings() {
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [musicEnabled, setMusicEnabledState] = useState(true);

  useEffect(() => {
    const load = async () => {
      const sound = await AsyncStorage.getItem(SOUND_ENABLED_KEY);
      const music = await AsyncStorage.getItem(MUSIC_ENABLED_KEY);

      if (sound !== null) {
        setSoundEnabledState(sound === "true");
      }

      if (music !== null) {
        setMusicEnabledState(music === "true");
      }
    };

    load();
  }, []);

  const setSoundEnabled = async (enabled: boolean) => {
    setSoundEnabledState(enabled);

    await AsyncStorage.setItem(
      SOUND_ENABLED_KEY,
      String(enabled)
    );
  };

  const setMusicEnabled = async (enabled: boolean) => {
    setMusicEnabledState(enabled);

    await AsyncStorage.setItem(
      MUSIC_ENABLED_KEY,
      String(enabled)
    );
  };

  return {
    soundEnabled,
    musicEnabled,
    setSoundEnabled,
    setMusicEnabled,
  };
}