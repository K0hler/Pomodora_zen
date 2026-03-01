import React, { useRef, useEffect } from 'react';
import LottieView from 'lottie-react-native';

interface LottiePlayPauseProps {
  isPlaying: boolean;     // true = show pause icon, false = show play icon
  size?: number;          // default 40
  colorFilters?: Array<{ keypath: string; color: string }>;
}

const PLAY_FRAME = 0;
const PAUSE_FRAME = 46;
const END_FRAME = 92;

export default function LottiePlayPause({
  isPlaying,
  size = 40,
  colorFilters,
}: LottiePlayPauseProps) {
  const lottieRef = useRef<LottieView>(null);
  const isFirstRender = useRef(true);
  const prevIsPlaying = useRef(isPlaying);

  useEffect(() => {
    if (isFirstRender.current) {
      // On mount, snap to the correct frame without animating
      isFirstRender.current = false;
      prevIsPlaying.current = isPlaying;
      const frame = isPlaying ? PAUSE_FRAME : PLAY_FRAME;
      // play(from, to) with same frame = snap to that frame
      lottieRef.current?.play(frame, frame);
      return;
    }

    if (isPlaying === prevIsPlaying.current) return;
    prevIsPlaying.current = isPlaying;

    if (isPlaying) {
      // play -> pause morph (frames 0-46)
      lottieRef.current?.play(PLAY_FRAME, PAUSE_FRAME);
    } else {
      // pause -> play morph (frames 46-92)
      lottieRef.current?.play(PAUSE_FRAME, END_FRAME);
    }
  }, [isPlaying]);

  return (
    <LottieView
      ref={lottieRef}
      source={require('@/assets/lottie/play-pause.json')}
      style={{ width: size, height: size }}
      loop={false}
      autoPlay={false}
      colorFilters={colorFilters}
    />
  );
}
