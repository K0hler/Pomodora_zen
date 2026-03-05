import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    Easing,
    interpolate,
} from 'react-native-reanimated';

interface PlaybackIconProps {
    isPlaying: boolean;
    size?: number;
    color?: string;
    isPulsing?: boolean;
}

function PlaybackIcon({
    isPlaying,
    size = 40,
    color = "white",
    isPulsing = true,
}: PlaybackIconProps) {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.6);
    const progress = useSharedValue(isPlaying ? 1 : 0);

    useEffect(() => {
        if (isPulsing && !isPlaying) {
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
    }, [isPulsing, isPlaying]);

    useEffect(() => {
        progress.value = withTiming(isPlaying ? 1 : 0, { duration: 300, easing: Easing.inOut(Easing.ease) });
    }, [isPlaying]);

    const playStyle = useAnimatedStyle(() => {
        const p = progress.value;
        return {
            position: 'absolute',
            opacity: (1 - p) * opacity.value,
            transform: [
                { scale: scale.value * interpolate(p, [0, 1], [1, 0.7]) },
            ],
        };
    });

    const pauseStyle = useAnimatedStyle(() => {
        const p = progress.value;
        return {
            position: 'absolute',
            opacity: p * opacity.value,
            transform: [
                { scale: scale.value * interpolate(p, [0, 1], [0.7, 1]) },
            ],
        };
    });

    return (
        <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
            <Animated.View style={playStyle}>
                <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                    <Path
                        d="M5 3L19 12L5 21V3Z"
                        stroke={color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </Svg>
            </Animated.View>

            <Animated.View style={pauseStyle}>
                <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                    <Path
                        d="M9 4V20M15 4V20"
                        stroke={color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </Svg>
            </Animated.View>
        </View>
    );
}

// React.memo предотвращает лишние перерисовки компонента каждую секунду из-за основного таймера
export default React.memo(PlaybackIcon);
