
import type { WoodPiece } from "@/data/woodLevels";
import {
  WOOD_COLORS,
  type WoodColor,
} from "@/theme/woodColors";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from "react-native";
import Svg, {
  Circle,
  Defs,
  RadialGradient,
  Stop,
} from "react-native-svg";
import type { BoardHole } from "./WoodenBoard";

import { useTheme } from "@/theme/useTheme";
import { ImageBackground } from "react-native";

export type GoalBead = {
  holeIndex: number;
  color: WoodColor;
};

type Props = {
  holes: BoardHole[];
  goal: GoalBead[];
  pieces: WoodPiece[];
  hiddenPieceIds?: number[];
  difficulty: string | null;
  solutionCount: number | null;
};

const VIEW_SIZE = 1000;

export default function GoalPreview(
  { holes,
     goal,
      pieces,
       hiddenPieceIds = [],
       difficulty,
  solutionCount,
 }: Props) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const { width, height } = useWindowDimensions();

  
  const { colors } = useTheme();
  const largeSize = Math.min(width - 28, height - 120);

  const hiddenHoleIndices = new Set(
    hiddenPieceIds.flatMap((pieceId) => {
      const piece = pieces.find((p) => p.id === pieceId);
      return piece?.holeIndices ?? [];
    })
  );
  
  const visibleGoal = goal.filter(
    (bead) => !hiddenHoleIndices.has(bead.holeIndex)
  );

  const renderBoard = (size: number) => (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
    >
      <Defs>
  <RadialGradient id="goalWood" cx="35%" cy="30%" r="75%">
    <Stop offset="0" stopColor="#F4D6A6" />
    <Stop offset="1" stopColor="#A86D39" />
  </RadialGradient>

  {Object.entries(WOOD_COLORS).map(([name, wood]) => (
    <RadialGradient
      key={name}
      id={`goal${name}`}
      cx="30%"
      cy="25%"
      r="75%"
    >
      <Stop offset="0" stopColor={wood.highlight} />
      <Stop offset="0.4" stopColor={wood.light} />
      <Stop offset="0.8" stopColor={wood.middle} />
      <Stop offset="1" stopColor={wood.edge} />
    </RadialGradient>
  ))}
</Defs>

      <Circle cx="500" cy="500" r="490" fill="#704323" />
      <Circle
        cx="500"
        cy="500"
        r="470"
        fill="url(#goalWood)"
      />

      {holes.map((hole, index) => (
        <React.Fragment key={`hole-${index}`}>
          <Circle
            cx={hole.x}
            cy={hole.y}
            r="42"
            fill="#A06B3D"
          />
          <Circle
            cx={hole.x}
            cy={hole.y + 3}
            r="34"
            fill="#D6AD73"
          />
        </React.Fragment>
      ))}

      {visibleGoal.map((bead, index) => {
        const hole = holes[bead.holeIndex];
        if (!hole) return null;

        return (
          <React.Fragment key={`bead-${index}`}>
            <Circle
              cx={hole.x}
              cy={hole.y + 4}
              r="39"
              fill="#58351D"
              opacity="0.5"
            />
            <Circle
              cx={hole.x}
              cy={hole.y}
              r="38"
              fill={`url(#goal${bead.color})`}
            />
            <Circle
              cx={hole.x - 11}
              cy={hole.y - 13}
              r="9"
              fill="#FFF0D0"
              opacity="0.35"
            />
          </React.Fragment>
        );
      })}
    </Svg>
  );

  return (
    <>
     <View style={styles.previewContainer}>
  <Pressable
    style={styles.preview}
    onPress={() => setExpanded(true)}
  >
    {renderBoard(60)}
  </Pressable>

  <Text style={styles.title}>
    {t("hint")}
  </Text>
</View>
<Modal
  visible={expanded}
  transparent
  animationType="fade"
  onRequestClose={() => setExpanded(false)}
  statusBarTranslucent
>
  <Pressable
    style={styles.overlay}
    onPress={() => setExpanded(false)}
  >
    <ImageBackground
      source={colors.backgroundImage}
      style={styles.modalBackground}
      resizeMode="cover"
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
      >
        <Text style={styles.largeTitle}>{t("goal")}</Text>

        {renderBoard(largeSize)}
        <Text style={styles.infoText}>
  {t("totalPieces")}: {pieces.length}
</Text>

        <View style={styles.levelInfo}>
          <Text style={styles.infoText}>
            {t("difficulty")}: {difficulty ?? "-"}
          </Text>

          <Text style={styles.infoText}>
            {t("variationsShort")}:{" "}
            {solutionCount === 401 ? "400+" : solutionCount ?? "-"}
          </Text>
        </View>

        <Text style={styles.hint}>{t("tapToClose")}</Text>
      </ScrollView>
    </ImageBackground>
  </Pressable>
</Modal>
    </>
  );
}

const styles = StyleSheet.create({
  
  overlay: {
    flex: 1,
    backgroundColor: "rgba(25, 14, 7, 0.94)",
    alignItems: "center",
    justifyContent: "center",
  },
  largeTitle: {
    fontSize: 30,
    fontWeight: "900",
    color: "#F8E7C9",
    marginBottom: 20,
  },
  hint: {
    fontSize: 13,
    color: "#E8C795",
    marginTop: 24,
  },

  levelInfo: {
    marginTop: 24,
    alignItems: "center",
    gap: 10,
  },
  
  infoText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#F8E7C9",
  },

  modalBackground: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
    width: "100%",
  },
  
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 30,
  },


  previewContainer: {
    alignItems: "center",
  },
  
  preview: {
    width: 70,
    height: 70,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#8B542C",
    borderWidth: 3,
    borderColor: "#D6A269",
    borderRadius: 16,
    elevation: 5,
  },
  
  title: {
    fontSize: 9,
    lineHeight: 12,
    fontWeight: "800",
    color: "#F8E7C9",
    textAlign: "center",
    marginTop: 3,
  },
});
