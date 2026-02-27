import { Audio } from 'expo-av';
import { SoundOption } from '@/types';

export const SOUND_FILES: Record<Exclude<SoundOption, 'none'>, ReturnType<typeof require>> = {
  bell: require('@/assets/sounds/bell.mp3'),
  gong: require('@/assets/sounds/gong.mp3'),
  birds: require('@/assets/sounds/birds.mp3'),
};

export async function playSound(soundOption: SoundOption): Promise<void> {
  if (soundOption === 'none') return;
  try {
    const { sound } = await Audio.Sound.createAsync(SOUND_FILES[soundOption]);
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync();
      }
    });
    await sound.playAsync();
  } catch (e) {
    console.warn('Failed to play sound:', e);
  }
}
