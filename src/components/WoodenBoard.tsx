
import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

export type BoardHole = {
  x: number;
  y: number;
};

type WoodenBoardProps = {
  size: number;
  holes: BoardHole[];
};

const VIEW_SIZE = 1000;

export default function WoodenBoard({
  size,
  holes,
}: WoodenBoardProps) {
  const scale = size / VIEW_SIZE;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
      >
        <Defs>
          <RadialGradient id="wood" cx="42%" cy="35%" r="70%">
            <Stop offset="0" stopColor="#F3D9A9" />
            <Stop offset="0.65" stopColor="#D6AD73" />
            <Stop offset="1" stopColor="#9A6337" />
          </RadialGradient>

          
<RadialGradient id="hole" cx="35%" cy="25%" r="80%">
  <Stop offset="0" stopColor="#1B100A" />
  <Stop offset="0.55" stopColor="#382316" />
  <Stop offset="0.82" stopColor="#694326" />
  <Stop offset="1" stopColor="#B17C49" />
</RadialGradient>

<RadialGradient id="holeEdge" cx="35%" cy="25%" r="80%">
  <Stop offset="0" stopColor="#F1D5A5" />
  <Stop offset="0.65" stopColor="#B77E48" />
  <Stop offset="1" stopColor="#704323" />
</RadialGradient>

        </Defs>

        {/* Външен дървен корпус */}
        <Circle
          cx="500"
          cy="500"
          r="492"
          fill="#704323"
        />
        <Circle
          cx="500"
          cy="500"
          r="480"
          fill="#A87543"
        />
        <Circle
          cx="500"
          cy="500"
          r="466"
          fill="url(#wood)"
          stroke="#704323"
          strokeWidth="9"
        />

        {/* Дървесни шарки */}
        <Ellipse
          cx="500"
          cy="500"
          rx="430"
          ry="430"
          fill="none"
          stroke="#A87848"
          strokeWidth="3"
          opacity="0.35"
        />
        <Ellipse
          cx="500"
          cy="500"
          rx="390"
          ry="390"
          fill="none"
          stroke="#F5DDB2"
          strokeWidth="2"
          opacity="0.3"
        />

        <Path
          d="M130 390 Q300 330 450 370 T850 350"
          fill="none"
          stroke="#8C5B32"
          strokeWidth="5"
          opacity="0.22"
        />
        <Path
          d="M150 650 Q330 710 490 660 T840 680"
          fill="none"
          stroke="#8C5B32"
          strokeWidth="4"
          opacity="0.2"
        />
        <Path
          d="M280 150 Q350 220 500 190 T720 230"
          fill="none"
          stroke="#F8E4BE"
          strokeWidth="3"
          opacity="0.25"
        />

        {/* Отвори на дъската */}
        

{/* Големи издълбани дървени гнезда */}
{holes.map((hole, index) => (
  <React.Fragment key={index}>


    {/* Външна сянка */}
    {/* <Circle
      cx={hole.x}
      cy={hole.y + 5}
      r="43"
      fill="#56351D"
      opacity="0.55"
    /> */}

    {/* Светъл дървен ръб */}
    <Circle
      cx={hole.x}
      cy={hole.y}
      r="41"
      fill="#E2BD89"
    />

    {/* Издълбана дървена стена */}
    <Circle
      cx={hole.x}
      cy={hole.y}
      r="36"
      fill="#98633A"
    />

    {/* Светла дървена вътрешна стена */}
<Circle
  cx={hole.x}
  cy={hole.y + 2}
  r="31"
  fill="#C18B53"
/>

{/* Дървено дъно */}
<Circle
  cx={hole.x}
  cy={hole.y + 2}
  r="27"
  fill="#D6AD73"
/>

{/* Естествен светъл отблясък */}
<Circle
  cx={hole.x - 7}
  cy={hole.y - 5}
  r="12"
  fill="#E8C795"
  opacity="0.35"
/>
    {/* Отражение по горната част */}
    <Path
      d={`M ${hole.x - 25} ${hole.y - 16}
          Q ${hole.x} ${hole.y - 35}
          ${hole.x + 25} ${hole.y - 16}`}
      fill="none"
      stroke="#F8E2B9"
      strokeWidth="3"
      opacity="0.7"
    />
  </React.Fragment>
))}


        {/* Вътрешен декоративен ръб */}
        <Circle
          cx="500"
          cy="500"
          r="450"
          fill="none"
          stroke="#F2D5A5"
          strokeWidth="4"
          opacity="0.55"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
});
