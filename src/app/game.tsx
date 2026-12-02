
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from "react-native";

import Snowfall from "@/components/Snowfall";

import { useTranslation } from "react-i18next";

import { useTheme } from "@/theme/useTheme";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";

import { woodLevels } from "@/data/generatedLevels1000";

import { useAudioPlayer } from "expo-audio";



import {
  BOARD_HOLES
} from "@/data/woodBoard";

import {
  getOccupiedHoles,
  getPieceBounds,
  getSnappedPosition,
  rotateBeads,
  type GamePiece,
  type PiecePosition,
} from "@/game/gameLogic";



import GoalPreview, {
  type GoalBead,
} from "@/components/GoalPreview";

import WoodenPiece from "@/components/WoodenPiece";

import { SafeAreaView } from "react-native-safe-area-context";

import WoodenBoard from "@/components/WoodenBoard";


// =====================================
// ИНФОРМАЦИЯ ЗА ВЛАЧЕНЕ
// =====================================

type DragInfo = {
  id: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  touchX: number;
  touchY: number;
  moved: boolean;
};


// =====================================
// ОСНОВЕН ЕКРАН
// =====================================

export default function GameScreen() {
  // const { width } = useWindowDimensions();

  const { width, height } = useWindowDimensions();
const isLandscape = width > height;

// const [isChangingLevel, setIsChangingLevel] = useState(false);


  const { colors } = useTheme();
  const { t } = useTranslation();

  const moveSound = useAudioPlayer(
    require("@/assets/sounds/move.wav")
  );
  
  const placeSound = useAudioPlayer(
    require("@/assets/sounds/place.wav")
  );
  
  const errorSound = useAudioPlayer(
    require("@/assets/sounds/error.wav")
  );
  
  const undoSound = useAudioPlayer(
    require("@/assets/sounds/undo.wav")
  );
  
  const resetSound = useAudioPlayer(
    require("@/assets/sounds/reset.wav")
  );
  
  const completeSound = useAudioPlayer(
    require("@/assets/sounds/complete.wav")
  );
  
  const playSound = (player: typeof moveSound) => {
    player.seekTo(0);
    player.play();
  };
  const router = useRouter();

  const params = useLocalSearchParams<{
    level?: string;
    replay?: string;
  }>();
  
  const levelId = Math.max(
    1,
    Math.min(
      Number(params.level) || 1,
      woodLevels.length
    )
  );
  
  const currentLevel = woodLevels.find(
    (level) => level.id === levelId
  ) ?? woodLevels[0];
  
  const LEVEL_PIECES = currentLevel.pieces;
  
  const GAME_PIECES: GamePiece[] = LEVEL_PIECES.map(
    ({ holeIndices, ...piece }) => {
      const selectedHoles = holeIndices.map(
        (index) => BOARD_HOLES[index]
      );
  
      const minX = Math.min(
        ...selectedHoles.map((hole) => hole.x)
      );
  
      const minY = Math.min(
        ...selectedHoles.map((hole) => hole.y)
      );
  
      return {
        ...piece,
        beads: selectedHoles.map((hole) => ({
          x: hole.x - minX,
          y: hole.y - minY,
        })),
      };
    }
  );
  
  const LEVEL_GOAL: GoalBead[] = LEVEL_PIECES.flatMap(
    (piece) =>
      piece.holeIndices.map((holeIndex) => ({
        holeIndex,
        color: piece.color,
      }))
  );

  // const boardSize = Math.min(width - 56, 390);
  const boardSize = Math.min(
    (isLandscape ? height : width) - 56,
    390
  );
  const scale = boardSize / 1000;

  const boardRef = useRef<View>(null);
  const screenRef = useRef<View>(null);
  const STATS_KEY = "Woodoro_level_stats";

  const scrollRef = useRef<ScrollView>(null);
  const scrollYRef = useRef(0);
  const sideStartRef = useRef({
    pageY: 0,
    scrollY: 0,
  });

  const [placedPieces, setPlacedPieces] = useState<
    Record<number, PiecePosition>
  >({});

  const previousScaleRef = useRef(scale);

useEffect(() => {
  const previousScale = previousScaleRef.current;

  if (previousScale !== scale) {
    const ratio = scale / previousScale;

    setPlacedPieces((previous) => {
      const next: Record<number, PiecePosition> = {};

      Object.entries(previous).forEach(([id, position]) => {
        next[Number(id)] = {
          x: position.x * ratio,
          y: position.y * ratio,
        };
      });

      return next;
    });

    previousScaleRef.current = scale;
  }
}, [scale]);


const [highestLevel, setHighestLevel] = useState(1);

useEffect(() => {
  const loadProgress = async () => {
    try {
      const saved = await AsyncStorage.getItem(
        "Woodoro_highest_level"
      );

      const highest = saved ? Number(saved) : 1;

      setHighestLevel(
        Math.min(Math.max(highest, 1), woodLevels.length)
      );
    } catch (error) {
      console.log("Error loading level progress:", error);
    }
  };

  loadProgress();
}, []);

  const [dragging, setDragging] = useState<DragInfo | null>(null);

  const [undoAvailable, setUndoAvailable] = useState(true);

  const [moveCount, setMoveCount] = useState(0);

  const [rotations, setRotations] = useState<
    Record<number, number>
  >({});


  const isLevelCompleted =
  GAME_PIECES.length > 0 &&
  GAME_PIECES.every(
    (piece) => placedPieces[piece.id] !== undefined
  );

const [showCongratulations, setShowCongratulations] =
  useState(false);

const completionSavedRef = useRef(false);

useEffect(() => {
  setPlacedPieces({});
  setRotations({});
  setDragging(null);
  setUndoAvailable(true);
  setShowCongratulations(false);
  setMoveCount(0);

  dragRef.current = null;
  historyRef.current = [];
  completionSavedRef.current = false;
}, [levelId]);

useEffect(() => {
  if (!isLevelCompleted || completionSavedRef.current) {
    return;
  }

  completionSavedRef.current = true;
  playSound(completeSound);
  setShowCongratulations(true);

  // const saveProgress = async () => {
  //   try {
  //     const saved = await AsyncStorage.getItem(
  //       "Woodoro_highest_level"
  //     );

  //     const highestLevel = saved
  //       ? Number(saved)
  //       : 1;

  //     const nextHighest = Math.min(
  //       Math.max(highestLevel, levelId + 1),
  //       woodLevels.length
  //     );

  //     await AsyncStorage.setItem(
  //       "Woodoro_highest_level",
  //       String(nextHighest)
  //     );
  //   } catch (error) {
  //     console.log("Error saving level progress:", error);
  //   }
  // };


  const saveProgress = async () => {
    try {
      // Запис на прогреса
      const saved = await AsyncStorage.getItem(
        "Woodoro_highest_level"
      );
  
      const highestLevel = saved ? Number(saved) : 1;
  
      const nextHighest = Math.min(
        Math.max(highestLevel, levelId + 1),
        woodLevels.length
      );
  
      await AsyncStorage.setItem(
        "Woodoro_highest_level",
        String(nextHighest)
      );

      setHighestLevel(nextHighest);
  
      // Запис на статистиката
      const savedStats = await AsyncStorage.getItem(STATS_KEY);
      const stats = savedStats ? JSON.parse(savedStats) : {};
  
      const previous = stats[String(levelId)];
  
      stats[String(levelId)] = {
        minMoves: previous
          ? Math.min(previous.minMoves, moveCount)
          : moveCount,
  
        maxMoves: previous
          ? Math.max(previous.maxMoves, moveCount)
          : moveCount,
  
        attempts: (previous?.attempts ?? 0) + 1,
      };
  
      await AsyncStorage.setItem(
        STATS_KEY,
        JSON.stringify(stats)
      );
  
    } catch (error) {
      console.log("Error saving level progress and stats:", error);
    }
  };

  saveProgress();
}, [isLevelCompleted, levelId, moveCount]);
  
  
  const dragRef = useRef<DragInfo | null>(null);

  const placedRef = useRef(placedPieces);
  placedRef.current = placedPieces;

  const rotationsRef = useRef(rotations);
rotationsRef.current = rotations;

type GameSnapshot = {
  placedPieces: Record<number, PiecePosition>;
  rotations: Record<number, number>;
};

const historyRef = useRef<GameSnapshot[]>([]);

const saveHistory = () => {
  historyRef.current.push({
    placedPieces: { ...placedRef.current },
    rotations: { ...rotationsRef.current },
  });
};

const undoMove = () => {
  if (!undoAvailable) return;

  const previous = historyRef.current.pop();

  if (!previous) return;
  playSound(undoSound);

  setPlacedPieces(previous.placedPieces);
  setRotations(previous.rotations);

  dragRef.current = null;
  setDragging(null);

  setUndoAvailable(false);
};

const resetBoard = () => {
    playSound(resetSound);
  historyRef.current = [];

  dragRef.current = null;
  setDragging(null);

  setPlacedPieces({});
  setRotations({});
  setMoveCount(0); // Нулира броя ходове
  setUndoAvailable(true);
};

  const screenYRef = useRef(0);
  const screenXRef = useRef(0);


  const handleNextLevel = () => {
    if (levelId >= woodLevels.length) {
      router.back();
      return;
    }
  
    router.replace({
      pathname: "/game",
      params: {
        level: String(levelId + 1),
        replay: "false",
      },
    });
  };


  const navigateToLevel = (nextLevel: number) => {
    router.setParams({
      level: String(nextLevel),
      replay: "false",
    });
  };
  
  const handlePreviousLevel = () => {
    if (levelId <= 1) return;
    navigateToLevel(levelId - 1);
  };
  
  const handleLevelForward = () => {
    if (levelId >= highestLevel) return;
    navigateToLevel(levelId + 1);
  };

  // =====================================
  // ЗАПОЧВАНЕ НА ВЛАЧЕНЕ
  // =====================================

  const startDrag = (
    id: number,
    pageX: number,
    pageY: number,
    localX: number,
    localY: number
  ) => {
    const existingPosition = placedRef.current[id];

    const begin = (x: number, y: number) => {
      const drag: DragInfo = {
        id,
        x,
        y,
        startX: x,
        startY: y,
        touchX: pageX,
        touchY: pageY,
        moved: false,
      };

      dragRef.current = drag;
      setDragging(drag);
    };

    if (existingPosition) {
      boardRef.current?.measureInWindow((x, y) => {
        begin(
          x + existingPosition.x,
          y + existingPosition.y
        );
      });
    } else {
      begin(pageX - localX, pageY - localY);
    }
  };

  // =====================================
  // ДВИЖЕНИЕ НА ФИГУРА
  // =====================================

  const moveDrag = (pageX: number, pageY: number) => {
    const current = dragRef.current;
    if (!current) return;

    const dx = pageX - current.touchX;
    const dy = pageY - current.touchY;

    const moved = Math.hypot(dx, dy) > 8 || current.moved;

    if (moved && !current.moved) {
      playSound(moveSound);
    }

    const updated: DragInfo = {
      ...current,
      x: current.startX + dx,
      y: current.startY + dy,
      moved,
    };

    dragRef.current = updated;
    setDragging(updated);
  };

  // =====================================
  // КРАЙ НА ВЛАЧЕНЕТО
  // =====================================

  const endDrag = (pageX: number, pageY: number) => {
    const current = dragRef.current;
    if (!current) return;

    const piece = GAME_PIECES.find(
      (item) => item.id === current.id
    );

    if (!piece) {
      dragRef.current = null;
      setDragging(null);
      return;
    }

    const finalX =
      current.startX + pageX - current.touchX;

    const finalY =
      current.startY + pageY - current.touchY;

    dragRef.current = null;
    setDragging(null);

    // КРАТКО ДОКОСВАНЕ = ЗАВЪРТАНЕ

    if (!current.moved) {
      const nextRotation =
        ((rotations[piece.id] ?? 0) + 1) % 4;

      const rotatedBeads = rotateBeads(
        piece.beads,
        nextRotation
      );

      const existingPosition = placedRef.current[piece.id];

      // Фигурата е в поставката

      if (!existingPosition) {
        saveHistory();
       

        setRotations((previous) => ({
          ...previous,
          [piece.id]: nextRotation,
        }));

        return;
      }

      // Фигурата е върху дъската

      const oldBeads = rotateBeads(
        piece.beads,
        rotations[piece.id] ?? 0
      );

      const oldBounds = getPieceBounds(oldBeads, scale);
      const newBounds = getPieceBounds(rotatedBeads, scale);

      const newPosition = {
        x:
          existingPosition.x +
          (oldBounds.width - newBounds.width) / 2,
        y:
          existingPosition.y +
          (oldBounds.height - newBounds.height) / 2,
      };

      const occupiedHoles = getOccupiedHoles({
        pieces: GAME_PIECES,
        boardHoles: BOARD_HOLES,
        placedPieces: placedRef.current,
        rotations,
        scale,
        excludedPieceId: piece.id,
      });

      const snappedPosition = getSnappedPosition({
        beads: rotatedBeads,
        position: newPosition,
        boardHoles: BOARD_HOLES,
        scale,
        occupiedHoles,
      });

      if (snappedPosition) {
        playSound(placeSound);
        saveHistory();
       
        setRotations((previous) => ({
          ...previous,
          [piece.id]: nextRotation,
        }));

        setPlacedPieces((previous) => ({
          ...previous,
          [piece.id]: snappedPosition,
        }));
      }

      return;
    }

    // ИСТИНСКО ВЛАЧЕНЕ

    const rotatedBeads = rotateBeads(
      piece.beads,
      rotations[piece.id] ?? 0
    );

    boardRef.current?.measureInWindow((boardX, boardY) => {
      const relativePosition = {
        x: finalX - boardX,
        y: finalY - boardY,
      };

      const occupiedHoles = getOccupiedHoles({
        pieces: GAME_PIECES,
        boardHoles: BOARD_HOLES,
        placedPieces: placedRef.current,
        rotations,
        scale,
        excludedPieceId: piece.id,
      });

      const snappedPosition = getSnappedPosition({
        beads: rotatedBeads,
        position: relativePosition,
        boardHoles: BOARD_HOLES,
        scale,
        occupiedHoles,
      });

      if (snappedPosition) {
        playSound(placeSound);
        saveHistory();
        setMoveCount((previous) => previous + 1);
        setPlacedPieces((previous) => ({
          ...previous,
          [piece.id]: snappedPosition,
        }));
      } else {
        playSound(errorSound);
        if (placedRef.current[piece.id]) {
          saveHistory();
          setMoveCount((previous) => previous + 1);
        }
      
        setPlacedPieces((previous) => {
          const next = { ...previous };
          delete next[piece.id];
          return next;
        });
      }
    });
  };

  // =====================================
  // ИЗОБРАЗЯВАНЕ НА ФИГУРА
  // =====================================

  const renderPiece = (piece: GamePiece, pieceScale = scale) => (
    <WoodenPiece
      beads={rotateBeads(
        piece.beads,
        rotations[piece.id] ?? 0
      )}
      color={piece.color}
      scale={pieceScale}
      onTouchStart={(pageX, pageY, localX, localY) =>
        startDrag(
          piece.id,
          pageX,
          pageY,
          localX,
          localY
        )
      }
      onMove={moveDrag}
      onTouchEnd={endDrag}
    />
  );




  const availablePieces = GAME_PIECES.filter(
    (piece) => !placedPieces[piece.id]
  );
  
  
const renderSideTray = (pieces: GamePiece[]) => {
  const widestPiece = pieces.reduce((maxWidth, piece) => {
    const rotatedBeads = rotateBeads(
      piece.beads,
      rotations[piece.id] ?? 0
    );

    const { width } = getPieceBounds(
      rotatedBeads,
      scale * 0.75
    );

    return Math.max(maxWidth, width);
  }, 0);

  const trayWidth = Math.max(105, Math.ceil(widestPiece + 24));

  return (
    <View
      style={[
        styles.sideTray,
        { width: trayWidth },
      ]}
    >
      {pieces.map((piece) => (
        <View
          key={piece.id}
          style={{
            opacity: dragging?.id === piece.id ? 0 : 1,
          }}
        >
          {renderPiece(piece, scale * 0.75)}
        </View>
      ))}
    </View>
  );
};


  // =====================================
  // ЕКРАН
  // =====================================

  return (
    <ImageBackground
    source={colors.backgroundImage}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
      {/* {isChangingLevel && (
  <View style={styles.loadingOverlay}>
    <ActivityIndicator size="large" color="#A87543" />
    <Text style={styles.loadingText}>
  {t("loadingLevel")}
</Text>
  </View>
)} */}
        <StatusBar barStyle="dark-content" />

        <View
          ref={screenRef}
          collapsable={false}
          style={{ flex: 1 }}
          onLayout={() => {
            screenRef.current?.measureInWindow((x, y) => {
              screenXRef.current = x;
              screenYRef.current = y;
            });
          }}
        >
          <ScrollView
            ref={scrollRef}
            scrollEnabled={!dragging}
            onScroll={(event) => {
              scrollYRef.current = event.nativeEvent.contentOffset.y;
            }}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Заглавна част */}

            <View style={styles.header}>
              <Text style={styles.title}>
                <Text style={{ color: colors.text }}>Wood</Text>
                <Text style={{ color: "#65000B" }}>Oro</Text>
              </Text>
              <Text style={styles.subtitle}>
              {t("woodenPuzzle")}
              </Text>
            </View>

            {/* Горна навигация */}

            <View style={styles.topBar}>
            <Pressable
  style={styles.navButton}
  onPress={() => router.back()}
>
                <Text style={styles.navIcon}>‹</Text>
              </Pressable>

              <View style={styles.levelNavigation}>
                <Pressable
                  style={styles.levelArrow}
                  onPress={handlePreviousLevel}
                >
                  <Text style={styles.levelArrowIcon}>‹</Text>
                </Pressable>

                <View style={styles.levelContainer}>
                <Text  allowFontScaling={false} style={styles.levelCaption}>{t("level")}</Text>
                  <Text  allowFontScaling={false} style={styles.levelNumber}>
  {String(levelId).padStart(2, "0")}
</Text>
                </View>

                <Pressable
                  style={styles.levelArrow}
                  onPress={handleLevelForward}
                >
                  <Text style={styles.levelArrowIcon}>›</Text>
                </Pressable>
              </View>

              {/* Undo и Reset */}

              <View style={styles.controls}>
              {/* <Pressable
  style={[
    styles.navButton,
    !undoAvailable && styles.disabledButton,
  ]}
  onPress={undoMove}
  disabled={!undoAvailable}
>
  <Text
    style={[
      styles.navIcon,
      !undoAvailable && styles.disabledIcon,
    ]}
  >
    ↶
  </Text>
</Pressable> */}

<View style={styles.moveCounter}>
  <Text allowFontScaling={false} style={styles.moveCounterLabel}>
  {t("moves")}
  </Text>

  <Text allowFontScaling={false}  style={styles.moveCounterNumber}>
    {moveCount}
  </Text>
</View>
                 

<Pressable
  style={styles.navButton}
  onPress={resetBoard}
>
  <Text style={styles.navIcon}>⟳</Text>
</Pressable>
              </View>
            </View>

            {isLandscape ? (
  <View style={styles.landscapeLayout}>
    {/* Лява поставка */}
    {renderSideTray(availablePieces.slice(0, 2))}

    {/* Дъска */}
    <View style={[styles.boardSection, styles.landscapeBoardSection]}>
    <View
  style={[
    styles.goalPosition,
    isLandscape && styles.goalPositionLandscape,
  ]}
>
        <GoalPreview
          holes={BOARD_HOLES}
          goal={LEVEL_GOAL}
          pieces={LEVEL_PIECES}
          hiddenPieceIds={currentLevel.hintPieceIds}
          difficulty={currentLevel.difficulty}
          solutionCount={currentLevel.solutionCount}
        />
      </View>

      <View style={styles.boardForeground}>
        <View
          ref={boardRef}
          collapsable={false}
          style={{
            width: boardSize,
            height: boardSize,
          }}
        >
          <WoodenBoard
            size={boardSize}
            holes={BOARD_HOLES}
          />

          {GAME_PIECES.map((piece) => {
            const position = placedPieces[piece.id];

            if (!position) return null;

            return (
              <View
                key={piece.id}
                style={{
                  position: "absolute",
                  left: position.x,
                  top: position.y,
                  opacity: dragging?.id === piece.id ? 0 : 1,
                }}
              >
                {renderPiece(piece)}
              </View>
            );
          })}
        </View>
      </View>
    </View>

    {/* Дясна поставка */}
    {renderSideTray(availablePieces.slice(2, 4))}
  </View>
) : (
  <>
    {/* Сегашната портретна подредба */}
    <View style={styles.boardSection}>
    <View
  style={[
    styles.goalPosition,
    isLandscape && styles.goalPositionLandscape,
  ]}
>
      
        <GoalPreview
          holes={BOARD_HOLES}
          goal={LEVEL_GOAL}
          pieces={LEVEL_PIECES}
          hiddenPieceIds={currentLevel.hintPieceIds}
          difficulty={currentLevel.difficulty}
          solutionCount={currentLevel.solutionCount}
        />
      </View>

      <View
  style={[
    styles.boardForeground,
    !isLandscape && { transform: [{ translateY: -30 }] },
  ]}
>
        <View
          ref={boardRef}
          collapsable={false}
          style={{
            width: boardSize,
            height: boardSize,
          }}
        >
          <WoodenBoard size={boardSize} holes={BOARD_HOLES} />

          {GAME_PIECES.map((piece) => {
            const position = placedPieces[piece.id];

            if (!position) return null;

            return (
              <View
                key={piece.id}
                style={{
                  position: "absolute",
                  left: position.x,
                  top: position.y,
                  opacity: dragging?.id === piece.id ? 0 : 1,
                }}
              >
                {renderPiece(piece)}
              </View>
            );
          })}
        </View>
      </View>
    </View>

    <View style={styles.tray}>
      <Text style={styles.trayTitle}>{t("woodenPieces")}</Text>

      <View style={styles.piecesRow}>
        {availablePieces.slice(0, 3).map((piece) => (
          <View
            key={piece.id}
            style={{
              opacity: dragging?.id === piece.id ? 0 : 1,
            }}
          >
            {renderPiece(piece, scale * 0.75)}
          </View>
        ))}
      </View>
    </View>
  </>
)}

<Text style={styles.footer}>
  {t("placeAllPieces")}
</Text>

            

            

            
          </ScrollView>


{/* Лява зона за скрол */}
{/* <View
  style={styles.leftScrollZone}
  onStartShouldSetResponder={() => true}
  onMoveShouldSetResponder={() => true}
  onResponderGrant={(event) => {
    sideStartRef.current = {
      pageY: event.nativeEvent.pageY,
      scrollY: scrollYRef.current,
    };
  }}
  onResponderMove={(event) => {
    const dy =
      event.nativeEvent.pageY - sideStartRef.current.pageY;

    const nextY = Math.max(
      0,
      sideStartRef.current.scrollY - dy
    );

    scrollRef.current?.scrollTo({
      y: nextY,
      animated: false,
    });
  }}
/> */}

{/* Дясна зона за скрол */}
{/* <View
  style={styles.rightScrollZone}
  onStartShouldSetResponder={() => true}
  onMoveShouldSetResponder={() => true}
  onResponderGrant={(event) => {
    sideStartRef.current = {
      pageY: event.nativeEvent.pageY,
      scrollY: scrollYRef.current,
    };
  }}
  onResponderMove={(event) => {
    const dy =
      event.nativeEvent.pageY - sideStartRef.current.pageY;

    const nextY = Math.max(
      0,
      sideStartRef.current.scrollY - dy
    );

    scrollRef.current?.scrollTo({
      y: nextY,
      animated: false,
    });
  }}
/> */}


          {/* Фигура по време на влачене */}

          {dragging && (
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                left: dragging.x - screenXRef.current,
                top: dragging.y - screenYRef.current,
                zIndex: 100,
                elevation: 20,
              }}
            >
              {(() => {
                const piece = GAME_PIECES.find(
                  (item) => item.id === dragging.id
                );

                if (!piece) return null;

                return (
                  <WoodenPiece
                    beads={rotateBeads(
                      piece.beads,
                      rotations[piece.id] ?? 0
                    )}
                    color={piece.color}
                    scale={scale}
                  />
                );
              })()}
            </View>
          )}
        </View>
        {showCongratulations && (
  <View style={styles.congratsOverlay}>
    <View style={styles.congratsCard}>
      <Text style={styles.congratsEmoji}>✨🏆✨</Text>

      <Text style={styles.congratsTitle}>
      {t("congratulations")}
      </Text>

      <Text style={styles.congratsSubtitle}>
      {t("levelCompleted", { level: levelId })}
      </Text>

      <Pressable
        style={styles.nextLevelButton}
        onPress={handleNextLevel}
      >
        <Text style={styles.nextLevelButtonText}>
        {levelId < woodLevels.length
  ? t("nextLevel")
  : t("finish")}
        </Text>
      </Pressable>
    </View>
  </View>
)}
           </SafeAreaView>

<Snowfall />
</ImageBackground>
  );
}

// =====================================
// СТИЛОВЕ
// =====================================

const styles = StyleSheet.create({
  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 14,
    paddingBottom: 30,
  },

  levelContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minWidth: 78,
  },

  levelCaption: {
    fontSize: 13,
    fontWeight: "900",
    color: "#F8E7C9",
    letterSpacing: 1,
  },

  levelNumber: {
    fontSize: 18,
    fontWeight: "900",
    color: "#4A2C17",
  },

  topBar: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    marginBottom: 6,
  },

  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#A87543",
    borderWidth: 2,
    borderColor: "#704323",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },

  navIcon: {
    fontSize: 25,
    lineHeight: 38,
    color: "#F8E7C9",
    fontWeight: "900",
    transform: [{ translateY: -10 }],
  },

  levelNavigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#A87543",
    borderWidth: 2,
    borderColor: "#704323",
    borderRadius: 20,
    paddingHorizontal: 4,
    height: 42,
    elevation: 5,
  },

  levelArrow: {
    width: 28,
    alignItems: "center",
    justifyContent: "center",
  },

  levelArrowIcon: {
    fontSize: 28,
    color: "#F8E7C9",
    fontWeight: "900",
    transform: [{ translateY: -10 }],
  },

  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  header: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 12,
  },

  logo: {
    fontSize: 30,
    fontWeight: "900",
    color: "#583719",
    letterSpacing: 2,
  },

  subtitle: {
    fontSize: 10,
    letterSpacing: 4,
    color: "#79532F",
    marginTop: 2,
  },

  controlButton: {
    width: 66,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#E4C18C",
    borderWidth: 1,
    borderColor: "#80532D",
    alignItems: "center",
    justifyContent: "center",
  },

  controlIcon: {
    fontSize: 27,
    lineHeight: 29,
    color: "#513016",
    fontWeight: "bold",
  },

  controlLabel: {
    fontSize: 9,
    fontWeight: "900",
    color: "#513016",
    letterSpacing: 1,
  },

  boardSection: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 110,
    marginBottom: 8,
    position: "relative",
  },

  tray: {
    width: "100%",
    maxWidth: 430,
    minHeight: 90, // беше 125
    marginTop: -30,
    backgroundColor: "#A87543",
    borderWidth: 5,
    borderColor: "#704323",
    borderRadius: 20,
    padding: 2, // беше 8
    alignItems: "center",
    elevation: 5,
  },

  trayTitle: {
    color: "#F8E7C9",
    fontWeight: "900",
    fontSize: 9,
    letterSpacing: 3,
    marginBottom: 8,
  },

  piecesRow: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-around",
    rowGap: 12,
  },

  piece: {
    flexDirection: "row",
    alignItems: "center",
  },

  beadDark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#744522",
    borderWidth: 2,
    borderColor: "#4C2C16",
    marginHorizontal: -2,
  },

  beadLight: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#E9C58E",
    borderWidth: 2,
    borderColor: "#A87543",
    marginHorizontal: -2,
  },

  beadBrown: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#B77A43",
    borderWidth: 2,
    borderColor: "#704323",
    marginHorizontal: -2,
  },

  footer: {
    marginTop: 10,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    color: "#704323",
    textAlign: "center",
  },

  background: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },

  goalPosition: {
    position: "absolute",
    top: -100,
    left: -20,
    zIndex: 0,
  },

  boardForeground: {
    zIndex: 10,
    
  },

  leftScrollZone: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 28,
    zIndex: 50,
  },
  
  rightScrollZone: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 28,
    zIndex: 50,
  },

  disabledButton: {
    backgroundColor: "#B8B8B8",
    borderColor: "#888888",
    elevation: 1,
  },
  
  disabledIcon: {
    color: "#777777",
  },


  congratsOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 200,
    elevation: 30,
    padding: 24,
  },
  
  congratsCard: {
    width: "100%",
    maxWidth: 330,
    backgroundColor: "#EED5A9",
    borderWidth: 4,
    borderColor: "#704323",
    borderRadius: 26,
    padding: 28,
    alignItems: "center",
    elevation: 15,
  },
  
  congratsEmoji: {
    fontSize: 54,
    marginBottom: 12,
  },
  
  congratsTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#583719",
    textAlign: "center",
    letterSpacing: 1,
  },
  
  congratsSubtitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#79532F",
    marginTop: 10,
    marginBottom: 25,
  },
  
  nextLevelButton: {
    width: "100%",
    backgroundColor: "#704323",
    paddingVertical: 16,
    borderRadius: 15,
    alignItems: "center",
    elevation: 5,
  },
  
  nextLevelButtonText: {
    color: "#F8E7C9",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 1,
  },

  moveCounter: {
    minWidth: 58,
    height: 40,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: "#A87543",
    borderWidth: 2,
    borderColor: "#704323",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  
  moveCounterLabel: {
    fontSize: 8,
    fontWeight: "900",
    color: "#F8E7C9",
    letterSpacing: 1,
  },
  
  moveCounterNumber: {
    fontSize: 17,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  landscapeLayout: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  
  landscapeBoardSection: {
    marginTop: 0,
    marginBottom: 0,
  },
  
  sideTray: {
    width: 105,
    minHeight: 150,
    backgroundColor: "#A87543",
    borderWidth: 4,
    borderColor: "#704323",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "space-around",
    gap: 12,
    elevation: 5,
  },
  goalPositionLandscape: {
    top: -70,
    left: -120,
  },

  loadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(245, 235, 218, 0.92)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    elevation: 100,
  },
  
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: "600",
    color: "#704323",
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 4,
  },

});
