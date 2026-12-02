

import React from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

import {
  getWoodPalette,
  type WoodColor,
} from "@/theme/woodColors";

export type BeadPosition = {
  x: number;
  y: number;
};




type WoodenPieceProps = {
  beads: BeadPosition[];
  // color?: "dark" | "light" | "medium";
  color: WoodColor;
  scale: number;
  isActive?: boolean;

  onTouchStart?: (
    pageX: number,
    pageY: number,
    localX: number,
    localY: number
  ) => void;

  onMove?: (pageX: number, pageY: number) => void;

  onTouchEnd?: (pageX: number, pageY: number) => void;
};



const RADIUS = 38;
const PADDING = 5;

export default function WoodenPiece({
  beads,
  color = "oak",
  scale,
  onTouchStart,
  onMove,
  onTouchEnd,
}: WoodenPieceProps) {
  if (beads.length === 0) return null;

  const wood = getWoodPalette(color);
  

  const minX = Math.min(...beads.map((b) => b.x)) - RADIUS - PADDING;
  const maxX = Math.max(...beads.map((b) => b.x)) + RADIUS + PADDING;
  const minY = Math.min(...beads.map((b) => b.y)) - RADIUS - PADDING;
  const maxY = Math.max(...beads.map((b) => b.y)) + RADIUS + PADDING;

  const viewWidth = maxX - minX;
  const viewHeight = maxY - minY;

  return (
    
<View
  onStartShouldSetResponder={() => true}
  onMoveShouldSetResponder={() => true}
  onResponderGrant={(event) => {
    const { pageX, pageY, locationX, locationY } =
      event.nativeEvent;

    onTouchStart?.(
      pageX,
      pageY,
      locationX,
      locationY
    );
  }}
  onResponderMove={(event) => {
    onMove?.(
      event.nativeEvent.pageX,
      event.nativeEvent.pageY
    );
  }}
  onResponderRelease={(event) => {
    onTouchEnd?.(
      event.nativeEvent.pageX,
      event.nativeEvent.pageY
    );
  }}
  onResponderTerminate={(event) => {
    onTouchEnd?.(
      event.nativeEvent.pageX,
      event.nativeEvent.pageY
    );
  }}
  style={{
    width: viewWidth * scale,
    height: viewHeight * scale,
  }}
>

      <Svg
        width="100%"
        height="100%"
        viewBox={`${minX} ${minY} ${viewWidth} ${viewHeight}`}
      >
        <Defs>
          <RadialGradient id="beadWood" cx="32%" cy="25%" r="75%">
            <Stop offset="0" stopColor={wood.highlight} />
            <Stop offset="0.4" stopColor={wood.light} />
            <Stop offset="0.8" stopColor={wood.middle} />
            <Stop offset="1" stopColor={wood.edge} />
          </RadialGradient>
        </Defs>

        {beads.map((bead, index) => (
          <React.Fragment key={index}>
            <Circle cx={bead.x} cy={bead.y + 5} r={RADIUS}
              fill="#422715" opacity="0.4" />
            <Circle cx={bead.x} cy={bead.y} r={RADIUS}
              fill={wood.edge} />
            <Circle cx={bead.x} cy={bead.y - 1} r={RADIUS - 3}
              fill="url(#beadWood)" />
            <Path
              d={`M ${bead.x - 18} ${bead.y + 4}
                  Q ${bead.x} ${bead.y - 10}
                  ${bead.x + 18} ${bead.y + 3}`}
              stroke={wood.edge}
              strokeWidth="2"
              opacity="0.35"
              fill="none"
            />
            <Ellipse
              cx={bead.x - 12}
              cy={bead.y - 17}
              rx="10"
              ry="5"
              fill="#FFF2D5"
              opacity="0.65"
            />
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
}

