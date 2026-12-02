
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  useWindowDimensions,
  View,
} from "react-native";

type Flake = {
  id: number;
  x: number;
  size: number;
  y: Animated.Value;
  opacity: Animated.Value;
  rotation: Animated.Value;
};

const WAIT_TIME = 40 * 1000;       
const SNOW_DURATION = 20 * 1000;  
const FLAKE_INTERVAL = 2300;      


export default function Snowfall() {
  const { width, height } = useWindowDimensions();
  const [flakes, setFlakes] = useState<Flake[]>([]);
  const nextId = useRef(0);
  const animations = useRef<Animated.CompositeAnimation[]>([]);

  useEffect(() => {
    let spawnInterval: ReturnType<typeof setInterval>;
    let snowTimeout: ReturnType<typeof setTimeout>;
    let nextSnowTimeout: ReturnType<typeof setTimeout>;

    let cancelled = false;

    const spawnFlake = () => {
      const id = nextId.current++;
      const duration = 6500 + Math.random() * 3000;

      const flake: Flake = {
        id,
        x: Math.random() * width,
        size: 10 + Math.random() * 10,
        y: new Animated.Value(-30),
        opacity: new Animated.Value(0),
        rotation: new Animated.Value(0),
      };

      setFlakes((previous) => [...previous, flake]);

      const animation = Animated.parallel([
        Animated.timing(flake.y, {
          toValue: height + 40,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(flake.opacity, {
            toValue: 0.85,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.delay(duration - 1700),
          Animated.timing(flake.opacity, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(flake.rotation, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]);

      animations.current.push(animation);

      animation.start(() => {
        setFlakes((previous) =>
          previous.filter((item) => item.id !== id)
        );
      });
    };

    const startSnow = () => {
      if (cancelled) return;

      spawnFlake();

      spawnInterval = setInterval(
        spawnFlake,
        FLAKE_INTERVAL
      );

      snowTimeout = setTimeout(() => {
        clearInterval(spawnInterval);

        animations.current.forEach((animation) =>
          animation.stop()
        );

        animations.current = [];
        setFlakes([]);

        nextSnowTimeout = setTimeout(
          startSnow,
          WAIT_TIME
        );
      }, SNOW_DURATION);
    };

    const initialTimeout = setTimeout(
      startSnow,
      WAIT_TIME
    );

    return () => {
      cancelled = true;

      clearTimeout(initialTimeout);
      clearTimeout(snowTimeout);
      clearTimeout(nextSnowTimeout);
      clearInterval(spawnInterval);

      animations.current.forEach((animation) =>
        animation.stop()
      );

      animations.current = [];
    };
  }, [width, height]);

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999,
        elevation: 999,
      }}
    >
      {flakes.map((flake) => (
        <Animated.Text
          key={flake.id}
          style={{
            position: "absolute",
            left: flake.x,
            top: 0,
            fontSize: flake.size,
            color: "#FFFDF2",
            opacity: flake.opacity,
            transform: [
              { translateY: flake.y },
              {
                rotate: flake.rotation.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", "360deg"],
                }),
              },
            ],
          }}
        >
          ❄
        </Animated.Text>
      ))}
    </View>
  );
}
