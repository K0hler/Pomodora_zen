import React, { useEffect } from 'react';
import Svg, { Path } from 'react-native-svg';
import Animated, {
    useSharedValue,
    useAnimatedProps,
    withRepeat,
    withSequence,
    withTiming,
    Easing
} from 'react-native-reanimated';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function PlayPulseIcon({ size = 32, color = "white", isPulsing = true }) {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.6);

    useEffect(() => {
        if (isPulsing) {
            scale.value = withRepeat(
                withSequence(
                    withTiming(1.15, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
                    withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
                ),
                -1,
                true
            );

            opacity.value = withRepeat(
                withSequence(
                    withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
                    withTiming(0.6, { duration: 1000, easing: Easing.inOut(Easing.ease) })
                ),
                -1,
                true
            );
        } else {
            scale.value = withTiming(1, { duration: 300 });
            opacity.value = withTiming(0.6, { duration: 300 });
        }
    }, [isPulsing]);

    const animatedProps = useAnimatedProps(() => ({
        strokeOpacity: opacity.value,
        transform: [
            { translateX: 12 },
            { translateY: 12 },
            { scale: scale.value },
            { translateX: -12 },
            { translateY: -12 }
        ],
    }));

    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <AnimatedPath
                d="M5 3L19 12L5 21V3Z"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                animatedProps={animatedProps}
            />
        </Svg>
    );
}
