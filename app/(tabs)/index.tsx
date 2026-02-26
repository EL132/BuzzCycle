import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { VeloxText } from '@/components/velox-text';
import { VeloxColors } from '@/constants/theme';
import { Workout } from '@/types/workout';
import { formatDuration } from '@/utils/time';
import { saveWorkout } from '@/utils/workouts-storage';

export default function TrainingScreen() {
  const [isActive, setIsActive] = useState(false);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [lapStartedAtMs, setLapStartedAtMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [lapsMs, setLapsMs] = useState<number[]>([]);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 33);

    return () => clearInterval(interval);
  }, [isActive]);

  const totalMs = useMemo(() => {
    if (!isActive || !startedAtMs) {
      return 0;
    }
    return nowMs - startedAtMs;
  }, [isActive, nowMs, startedAtMs]);

  const currentLapMs = useMemo(() => {
    if (!isActive || !lapStartedAtMs) {
      return 0;
    }
    return nowMs - lapStartedAtMs;
  }, [isActive, lapStartedAtMs, nowMs]);

  const handleStart = () => {
    const start = Date.now();
    setNowMs(start);
    setStartedAtMs(start);
    setLapStartedAtMs(start);
    setLapsMs([]);
    setIsActive(true);
  };

  const handleLap = () => {
    if (!isActive || !lapStartedAtMs) {
      return;
    }
    const split = Date.now() - lapStartedAtMs;
    setLapsMs((prev) => [...prev, split]);
    setLapStartedAtMs(Date.now());
  };

  const handleStop = async () => {
    if (!isActive || !startedAtMs || !lapStartedAtMs) {
      return;
    }

    const ended = Date.now();
    const total = ended - startedAtMs;
    const currentLap = ended - lapStartedAtMs;
    const allLaps = currentLap > 0 ? [...lapsMs, currentLap] : lapsMs;

    const workout: Workout = {
      id: `${startedAtMs}-${Math.random().toString(36).slice(2, 8)}`,
      startedAt: new Date(startedAtMs).toISOString(),
      endedAt: new Date(ended).toISOString(),
      totalMs: total,
      lapMs: allLaps,
    };

    await saveWorkout(workout);

    setIsActive(false);
    setStartedAtMs(null);
    setLapStartedAtMs(null);
    setNowMs(Date.now());
    setLapsMs([]);
  };

  if (!isActive) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.idleContainer}>
          <Pressable style={styles.startButton} onPress={handleStart}>
            <VeloxText weight="bold" tone="default" style={styles.startText}>
              START
            </VeloxText>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.activeContainer}>
        <View style={styles.metricBlock}>
          <VeloxText tone="muted" style={styles.metricLabel}>
            Current Lap
          </VeloxText>
          <VeloxText tabular weight="bold" style={styles.primaryTimer}>
            {formatDuration(currentLapMs)}
          </VeloxText>
        </View>

        <View style={styles.metricBlock}>
          <VeloxText tone="muted" style={styles.metricLabel}>
            Total Time
          </VeloxText>
          <VeloxText tabular weight="medium" style={styles.secondaryTimer}>
            {formatDuration(totalMs)}
          </VeloxText>
        </View>

        <View style={styles.lapRow}>
          <VeloxText tone="muted">Lap Count</VeloxText>
          <VeloxText tabular tone="accent" weight="medium">
            {lapsMs.length + 1}
          </VeloxText>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.lapButton} onPress={handleLap}>
            <VeloxText tone="muted" weight="medium">
              LAP
            </VeloxText>
          </Pressable>
          <Pressable style={styles.stopButton} onPress={handleStop}>
            <VeloxText weight="bold" style={styles.stopText}>
              STOP
            </VeloxText>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: VeloxColors.matteBlack,
  },
  idleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  startButton: {
    width: '92%',
    maxWidth: 440,
    minHeight: 240,
    backgroundColor: VeloxColors.electricLime,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startText: {
    color: VeloxColors.matteBlack,
    fontSize: 56,
    letterSpacing: 1.8,
  },
  activeContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 36,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  metricBlock: {
    alignItems: 'center',
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 14,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  primaryTimer: {
    fontSize: 74,
    lineHeight: 84,
    color: VeloxColors.electricLime,
  },
  secondaryTimer: {
    fontSize: 42,
    lineHeight: 52,
  },
  lapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  lapButton: {
    borderWidth: 1,
    borderColor: '#2A2A2E',
    borderRadius: 10,
    minHeight: 44,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopButton: {
    flex: 1,
    borderRadius: 12,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#902D2D',
  },
  stopText: {
    fontSize: 20,
    letterSpacing: 0.8,
  },
});
