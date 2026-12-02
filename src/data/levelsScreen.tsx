

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";


import Snowfall from "@/components/Snowfall";


//  import { showRewardedAd } from "@/ads/AdService";

import { useTheme } from "@/theme/useTheme";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { woodLevels as levels } from "@/data/generatedLevels1000";

const PROGRESS_KEY = "Woodoro_highest_level";
const STATS_KEY = "Woodoro_level_stats";

const COMPLETED_LEVELS_KEY = "Woodoro_completed_levels";

type LevelStats = {
  minMoves: number;
  maxMoves: number;
  attempts: number;
};

export default function LevelsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  // const [highestLevel, setHighestLevel] = useState(1); за заклучване на нивата

  const [highestLevel, setHighestLevel] = useState(levels.length);

  const [levelStats, setLevelStats] =
    useState<Record<string, LevelStats>>({});

  const [selectedLevel, setSelectedLevel] =
    useState<number | null>(null);

    const [completedLevels, setCompletedLevels] = useState<number[]>([]);

  useEffect(() => {
    loadProgress();
    loadStats();
  }, []);

  const loadCompletedLevels = async () => {
    try {
      const saved = await AsyncStorage.getItem(COMPLETED_LEVELS_KEY);
  
      if (saved) {
        const parsed = JSON.parse(saved);
  
        if (Array.isArray(parsed)) {
          setCompletedLevels(parsed);
        }
      }
    } catch (error) {
      console.log("Error loading completed levels:", error);
    }
  };

  // const loadProgress = async () => {
  //   try {
  //     const saved =
  //       await AsyncStorage.getItem(PROGRESS_KEY);

  //     const level = saved
  //       ? Number(saved)
  //       : 1;

  //     if (
  //       Number.isFinite(level) &&
  //       level >= 1 &&
  //       level <= levels.length
  //     ) {
  //       setHighestLevel(level);
  //     }
  //   } catch (error) {
  //     console.log(
  //       "Error loading level progress:",
  //       error
  //     );
  //   }
  // };

  const loadProgress = async () => {
    setHighestLevel(levels.length);
  };

  const loadStats = async () => {
    try {
      const saved =
        await AsyncStorage.getItem(STATS_KEY);

      if (saved) {
        setLevelStats(JSON.parse(saved));
      }
    } catch (error) {
      console.log(
        "Error loading level stats:",
        error
      );
    }
  };

  const handleLevelPress = (
    levelId: number
  ) => {
    const unlocked =
      levelId <= highestLevel;

    if (!unlocked) {
      return;
    }

    const completed =
      levelId < highestLevel;

    // Вече изиграно ниво → модал
    if (completed) {
      setSelectedLevel(levelId);
      return;
    }

    // Текущо ниво → нормална игра
    router.push({
      pathname: "/game",
      params: {
        level: String(levelId),
        replay: "false",
      },
    });
  };

  const handleReplay = () => {
    if (selectedLevel === null) {
      return;
    }

    const levelId = selectedLevel;

    setSelectedLevel(null);

    router.push({
      pathname: "/game",
      params: {
        level: String(levelId),
        replay: "true",
      },
    });
  };


  
// const handleReplay = async () => {
//   if (selectedLevel === null) {
//     return;
//   }

//   const networkState = await NetInfo.fetch();

//   if (
//     !networkState.isConnected ||
//     networkState.isInternetReachable === false
//   ) {
//     Alert.alert(
//       t("internet.noConnectionTitle"),
//       t("internet.noConnectionMessage")
//     );
//     return;
//   }

//   const levelId = selectedLevel;

//   showRewardedAd(() => {
//     setSelectedLevel(null);

//     router.push({
//       pathname: "/game",
//       params: {
//         level: String(levelId),
//         replay: "true",
//       },
//     });
//   });
// };




  

  const selectedStats =
    selectedLevel !== null
      ? levelStats[String(selectedLevel)]
      : undefined;

  return (
    <ImageBackground
    source={colors.backgroundImage}
    style={styles.container}
    resizeMode="cover"
  >
      <Text style={styles.title}>
  <Text style={{ color: colors.text }}>Wood</Text>
  <Text style={{ color: "#65000B" }}>Oro</Text>
</Text>

      <Text
        style={[
          styles.subtitle,
          {
            color:
              colors.textSecondary,
          },
        ]}
      >
        {t("levels.chooseLevel")}
      </Text>

      <ScrollView
        contentContainerStyle={
          styles.levelsContainer
        }
        showsVerticalScrollIndicator={false}
      >
        {levels.map((level) => {
          const unlocked =
            level.id <= highestLevel;

          const completed =
            level.id < highestLevel;

          const current =
            level.id === highestLevel;

          return (
            <Pressable
              key={level.id}
              disabled={!unlocked}
              onPress={() =>
                handleLevelPress(level.id)
              }
              style={[
                styles.levelButton,
                {
                  backgroundColor:
                    colors.card,
                  shadowColor:
                    colors.black,
                },

                !unlocked && [
                  styles.lockedButton,
                  {
                    backgroundColor:
                      colors.surface,
                  },
                ],

                completed && [
                  styles.completedButton,
                  {
                    backgroundColor:
                      colors.surface,
                  },
                ],

                current && [
                  styles.currentButton,
                  {
                    backgroundColor:
                      colors.primary,
                  },
                ],
              ]}
            >
              {completed ? (
                <Text
                  style={[
                    styles.check,
                    {
                      color:
                        colors.primary,
                    },
                  ]}
                >
                  ✓
                </Text>
              ) : !unlocked ? (
                <Text style={styles.lock}>
                  🔒
                </Text>
              ) : (
                <Text
                  style={[
                    styles.play,
                    {
                      color:
                        colors.white,
                    },
                  ]}
                >
                  ▶
                </Text>
              )}

              <Text
                style={[
                  styles.levelNumber,
                  {
                    color: current
                      ? colors.white
                      : colors.text,
                  },
                  !unlocked && {
                    color:
                      colors.textSecondary,
                  },
                ]}
              >
                {level.id}
              </Text>
              {unlocked && (
  <Text
    style={[
      styles.difficulty,
      {
        color: current
          ? colors.white
          : colors.textSecondary,
      },
    ]}
  >
    {/* {level.difficulty} */}

    {level.difficulty ?? ""}
  </Text>
)}

              {current && (
                <Text
                  style={[
                    styles.currentText,
                    {
                      color:
                        colors.white,
                    },
                  ]}
                >
                  {t("levels.current")}
                </Text>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* ================= MODAL ================= */}

      <Modal
        visible={selectedLevel !== null}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setSelectedLevel(null)
        }
      >
        <View
  style={[
    styles.modalOverlay,
    {
      backgroundColor: "rgba(0,0,0,0.55)",
    },
  ]}
>
          <View
            style={[
              styles.modal,
              {
                backgroundColor:
                  colors.card,
                shadowColor:
                  colors.black,
              },
            ]}
          >
            <Text
              style={[
                styles.modalTitle,
                {
                  color: colors.text,
                },
              ]}
            >
              {t("levels.level")}{" "}
              {selectedLevel}
            </Text>

            <Text
              style={[
                styles.modalSubtitle,
                {
                  color:
                    colors.textSecondary,
                },
              ]}
            >
              {t("levels.completed")}
            </Text>

            <View style={styles.stats}>
  <View style={styles.stat}>
    <Text
      style={[
        styles.statNumber,
        {
          color: colors.primary,
        },
      ]}
    >
      {selectedStats?.minMoves ?? "-"}
    </Text>

    <Text
      style={[
        styles.statLabel,
        {
          color: colors.textSecondary,
        },
      ]}
    >
      {t("levels.minMoves")}
    </Text>
  </View>

  <View
    style={[
      styles.divider,
      {
        backgroundColor: colors.border,
      },
    ]}
  />

  <View style={styles.stat}>
    <Text
      style={[
        styles.statNumber,
        {
          color: colors.primary,
        },
      ]}
    >
      {selectedStats?.maxMoves ?? "-"}
    </Text>

    <Text
      style={[
        styles.statLabel,
        {
          color: colors.textSecondary,
        },
      ]}
    >
      {t("levels.maxMoves")}
    </Text>
  </View>

  <View
    style={[
      styles.divider,
      {
        backgroundColor: colors.border,
      },
    ]}
  />

  <View style={styles.stat}>
    <Text
      style={[
        styles.statNumber,
        {
          color: colors.primary,
        },
      ]}
    >
      {selectedStats?.attempts ?? "-"}
    </Text>

    <Text
      style={[
        styles.statLabel,
        {
          color: colors.textSecondary,
        },
      ]}
    >
      {t("levels.attempts")}
    </Text>
  </View>
</View>

            <Pressable
              onPress={handleReplay}
              style={[
                styles.replayButton,
                {
                  backgroundColor:
                    colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.replayText,
                  {
                    color:
                      colors.white,
                  },
                ]}
              >
                ↻ {t("levels.replay")}
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setSelectedLevel(null)
              }
              style={[
                styles.closeButton,
                {
                  borderColor:
                    colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.closeText,
                  {
                    color: colors.text,
                  },
                ]}
              >
                {t("close")}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <Snowfall />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 55,
  },

  title: {
    textAlign: "center",
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 3,
  },

  subtitle: {
    textAlign: "center",
    marginTop: 8,
    fontSize: 17,
    fontWeight: "700",
  },

  levelsContainer: {
    width: "92%",
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingTop: 30,
    paddingBottom: 40,
  },

  levelButton: {
    width: 70,
    height: 70,
    margin: 6,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  
    shadowOffset: {
      width: 0,
      height: 3,
    },
  
    shadowOpacity: 0.08,
    shadowRadius: 5,
  
    elevation: 3,
  },

  completedButton: {
    backgroundColor: "#DDF1E2",
  },

 

  lockedButton: {
    opacity: 0.65,
  },

  levelNumber: {
    fontSize: 22,
    fontWeight: "900",
  },

  check: {
    position: "absolute",
    top: 4,
    right: 7,
    fontSize: 14,
    fontWeight: "900",
  },

  lock: {
    position: "absolute",
    top: 4,
    right: 6,
    fontSize: 13,
  },

  play: {
    position: "absolute",
    top: 5,
    right: 7,
    fontSize: 11,
  },

  currentButton: {
    transform: [{ scale: 1.13 }],
  },
  
  currentText: {
    position: "absolute",
    bottom: 3,
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 0.5,
  },

  modalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  modal: {
    width: "88%",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",

    elevation: 10,

    shadowOffset: {
      width: 0,
      height: 5,
    },

    shadowOpacity: 0.25,
    shadowRadius: 12,
  },

  modalTitle: {
    fontSize: 27,
    fontWeight: "900",
  },

  modalSubtitle: {
    marginTop: 5,
    fontSize: 15,
    fontWeight: "600",
  },

  stats: {
    marginTop: 25,
    width: "85%",
    flexDirection: "row",
    alignItems: "center",
  },

  stat: {
    flex: 1,
    alignItems: "center",
  },

  statNumber: {
    fontSize: 30,
    fontWeight: "900",
  },

  statLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    textAlign: "center",
  },

  divider: {
    width: 1,
    height: 45,
  },

  replayButton: {
    width: "100%",
    marginTop: 26,
    paddingVertical: 14,
    borderRadius: 15,
    alignItems: "center",
  },

  replayText: {
    fontSize: 17,
    fontWeight: "900",
  },

  closeButton: {
    width: "100%",
    marginTop: 10,
    paddingVertical: 13,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
  },

  closeText: {
    fontSize: 15,
    fontWeight: "800",
  },

  difficulty: {
    marginTop: 2,
    marginBottom: 6,
    fontSize: 6,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 0.3,
  },
});