import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAudioPlayer } from "expo-audio";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const SOUND_ENABLED_KEY = "Woodoro_sound_enabled";
const MUSIC_ENABLED_KEY = "Woodoro_music_enabled";

const PLACE_SOUND = require("../../assets/sounds/place.wav");
const MOVE_SOUND = require("../../assets/sounds/move.wav");
const ERROR_SOUND = require("../../assets/sounds/error.wav");
const COMPLETE_SOUND = require("../../assets/sounds/complete.wav");
const MUSIC_SOUND = require("../../assets/sounds//woodoro_christmas_loop.wav");

const UNDO_SOUND = require("../../assets/sounds/undo.wav");
const RESET_SOUND = require("../../assets/sounds/reset.wav");

type AudioContextType = {
  soundEnabled: boolean;
  musicEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => Promise<void>;
  setMusicEnabled: (enabled: boolean) => Promise<void>;
  playPlace: () => void;
  playMove: () => void;
  playError: () => void;
  playComplete: () => void;

  playUndo: () => void;
playReset: () => void;
};

const AudioContext = createContext<AudioContextType | null>(null);

export function AudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const placePlayer = useAudioPlayer(PLACE_SOUND);
  const movePlayer = useAudioPlayer(MOVE_SOUND);
  const errorPlayer = useAudioPlayer(ERROR_SOUND);
  const completePlayer = useAudioPlayer(COMPLETE_SOUND);
  const musicPlayer = useAudioPlayer(MUSIC_SOUND);

  const undoPlayer = useAudioPlayer(UNDO_SOUND);
const resetPlayer = useAudioPlayer(RESET_SOUND);

  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [musicEnabled, setMusicEnabledState] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedSound =
          await AsyncStorage.getItem(SOUND_ENABLED_KEY);

        const savedMusic =
          await AsyncStorage.getItem(MUSIC_ENABLED_KEY);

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

 
const playSound = useCallback(
  (player: typeof placePlayer, volume: number) => {
    if (!soundEnabled) return;

    player.volume = volume;

    void (async () => {
      try {
        await player.seekTo(0);
        player.play();
      } catch (error) {
        console.log("Sound playback error:", error);
      }
    })();
  },
  [soundEnabled]
);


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

  const playUndo = useCallback(
    () => playSound(undoPlayer, 0.6),
    [playSound, undoPlayer]
  );
  
  const playReset = useCallback(
    () => playSound(resetPlayer, 0.6),
    [playSound, resetPlayer]
  );

  const setSoundEnabled = useCallback(
    async (enabled: boolean) => {
      setSoundEnabledState(enabled);

      await AsyncStorage.setItem(
        SOUND_ENABLED_KEY,
        String(enabled)
      );
    },
    []
  );

  const setMusicEnabled = useCallback(
    async (enabled: boolean) => {
      setMusicEnabledState(enabled);

      await AsyncStorage.setItem(
        MUSIC_ENABLED_KEY,
        String(enabled)
      );
    },
    []
  );

  return (
    <AudioContext.Provider
      value={{
        soundEnabled,
        musicEnabled,
        setSoundEnabled,
        setMusicEnabled,
        playPlace,
        playMove,
        playError,
        playComplete,
        playUndo,
playReset,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useGameAudio() {
  const context = useContext(AudioContext);

  if (context === null) {
    throw new Error(
      "useGameAudio must be used inside AudioProvider"
    );
  }

  return context;
}