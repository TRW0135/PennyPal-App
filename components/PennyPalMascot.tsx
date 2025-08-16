import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming,
  withSequence,
  withDelay
} from 'react-native-reanimated';

interface PennyPalMascotProps {
  message: string;
  mood?: 'happy' | 'worried' | 'excited';
}

export function PennyPalMascot({ message, mood = 'happy' }: PennyPalMascotProps) {
  const bounceAnimation = useSharedValue(0);
  const scaleAnimation = useSharedValue(1);

  useEffect(() => {
    // Continuous gentle bounce
    bounceAnimation.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 1000 }),
        withTiming(0, { duration: 1000 })
      ),
      -1,
      true
    );

    // Excitement animation for mood changes
    if (mood === 'excited') {
      scaleAnimation.value = withSequence(
        withTiming(1.1, { duration: 200 }),
        withTiming(1, { duration: 200 }),
        withTiming(1.05, { duration: 150 }),
        withTiming(1, { duration: 150 })
      );
    }
  }, [mood]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: bounceAnimation.value },
        { scale: scaleAnimation.value }
      ],
    };
  });

  const getMascotEmoji = () => {
    switch (mood) {
      case 'worried':
        return '🐿️';
      case 'excited':
        return '🐿️';
      default:
        return '🐿️';
    }
  };

  const getMascotColor = () => {
    switch (mood) {
      case 'worried':
        return '#F59E0B';
      case 'excited':
        return '#8B5CF6';
      default:
        return '#10B981';
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.mascot, animatedStyle]}>
        <View style={[styles.mascotCircle, { backgroundColor: getMascotColor() }]}>
          <Text style={styles.mascotEmoji}>{getMascotEmoji()}</Text>
        </View>
        <Text style={styles.mascotName}>Penny Pal</Text>
      </Animated.View>
      
      <View style={styles.speechBubble}>
        <Text style={styles.speechText}>{message}</Text>
        <View style={styles.speechTail} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  mascot: {
    alignItems: 'center',
    marginBottom: 16,
  },
  mascotCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  mascotEmoji: {
    fontSize: 36,
  },
  mascotName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 8,
  },
  speechBubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    maxWidth: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    position: 'relative',
  },
  speechText: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 22,
  },
  speechTail: {
    position: 'absolute',
    top: -8,
    left: '50%',
    marginLeft: -8,
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#FFFFFF',
  },
});