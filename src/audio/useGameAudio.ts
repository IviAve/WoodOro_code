import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAudioPlayer } from "expo-audio";
import { useCallback, useEffect, useState } from "react";

const SOUND_ENABLED_KEY = "Woodoro_sound_enabled";
const MUSIC_ENABLED_KEY = "Woodoro_music_enabled";

// Sound effects
const PLACE_SOUND = require("../../assets/sounds/place.wav");
const MOVE_SOUND = require("../../assets/sounds/move.wav");
const ERROR_SOUND = require("../../assets/sounds/error.wav");
const COMPLETE_SOUND = require("../../assets/sounds/complete.wav");

// Background music
const MUSIC_SOUND = require("../../assets/sounds/woodoro_christmas_loop.wav");

export function useGameAudio() {
  const placePlayer = useAudioPlayer(PLACE_SOUND);
  const movePlayer = useAudioPlayer(MOVE_SOUND);
  const errorPlayer = useAudioPlayer(ERROR_SOUND);
  const completePlayer = useAudioPlayer(COMPLETE_SOUND);
  const musicPlayer = useAudioPlayer(MUSIC_SOUND);

  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [musicEnabled, setMusicEnabledState] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // -------------------------
  // LOAD SETTINGS
  // -------------------------

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedSound = await AsyncStorage.getItem(SOUND_ENABLED_KEY);
        const savedMusic = await AsyncStorage.getItem(MUSIC_ENABLED_KEY);

        if (savedSound !== null) {
          setSoundEnabledState(savedSound === "true");
        }

        if (savedMusic !== null) {
          setMusicEnabledState(savedMusic === "true");
        }
      } catch (error) {
        console.log("Audio settings load error:", error);
      } finally {
        setSettingsLoaded(true);
      }
    };

    loadSettings();
  }, []);

  // -------------------------
  // MUSIC
  // -------------------------

  useEffect(() => {
    if (!settingsLoaded) return;

    musicPlayer.loop = true;
    musicPlayer.volume = 0.18;

    if (musicEnabled) {
      musicPlayer.play();
    } else {
      musicPlayer.pause();
    }
  }, [musicEnabled, settingsLoaded, musicPlayer]);

  // -------------------------
  // SOUND EFFECT HELPER
  // -------------------------

  const playSound = useCallback(
    (player: typeof placePlayer, volume = 1) => {
      if (!soundEnabled) return;

      player.volume = volume;

      // Start from the beginning every time
      void player.seekTo(0);
      player.play();
    },
    [soundEnabled]
  );

  // -------------------------
  // GAME SOUNDS
  // -------------------------

  const playPlace = useCallback(() => {
    playSound(placePlayer, 0.7);
  }, [playSound, placePlayer]);

  const playMove = useCallback(() => {
    playSound(movePlayer, 0.55);
  }, [playSound, movePlayer]);

  const playError = useCallback(() => {
    playSound(errorPlayer, 0.7);
  }, [playSound, errorPlayer]);

  const playComplete = useCallback(() => {
    playSound(completePlayer, 0.9);
  }, [playSound, completePlayer]);

  // -------------------------
  // SETTINGS
  // -------------------------

  const setSoundEnabled = useCallback(async (enabled: boolean) => {
    try {
      setSoundEnabledState(enabled);
      await AsyncStorage.setItem(
        SOUND_ENABLED_KEY,
        String(enabled)
      );
    } catch (error) {
      console.log("Sound settings save error:", error);
    }
  }, []);

  const setMusicEnabled = useCallback(async (enabled: boolean) => {
    try {
      setMusicEnabledState(enabled);
      await AsyncStorage.setItem(
        MUSIC_ENABLED_KEY,
        String(enabled)
      );
    } catch (error) {
      console.log("Music settings save error:", error);
    }
  }, []);

  return {
    // Sounds
    playPlace,
    playMove,
    playError,
    playComplete,

    // Settings
    soundEnabled,
    musicEnabled,
    setSoundEnabled,
    setMusicEnabled,
  };
}