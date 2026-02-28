import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, AppStateStatus, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LapList } from '@/components/lap-list';
import { VeloxText } from '@/components/velox-text';
import { VeloxColors } from '@/constants/theme';
import { Workout } from '@/types/workout';
import { formatDuration } from '@/utils/time';
import { saveWorkout } from '@/utils/workouts-storage';

// WIP: Disabled to avoid VisionCamera runtime errors in Expo Go.
// import { useCameraPermission } from '@/src/camera/CameraPermissionProvider';
// import { VeloxCamera } from '@/src/camera/VeloxCamera';

export default function TrainingScreen() {
  const [isRunning, setIsRunning] = useState(false);
  const [sessionStartedAtMs, setSessionStartedAtMs] = useState<number | null>(null);
  const [lapStartedAtMs, setLapStartedAtMs] = useState<number | null>(null);
  const [elapsedTotalMs, setElapsedTotalMs] = useState<number>(0);
  const [elapsedLapMs, setElapsedLapMs] = useState<number>(0);
  const [lapsMs, setLapsMs] = useState<number[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [isResumeRequired, setIsResumeRequired] = useState(false);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const lapFlashOpacity = useRef(new Animated.Value(0)).current;
  const isGranted = true;

  useEffect(() => {
    if (!isRunning || !sessionStartedAtMs || !lapStartedAtMs) {
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      setElapsedTotalMs(now - sessionStartedAtMs);
      setElapsedLapMs(now - lapStartedAtMs);
    }, 33);

    return () => clearInterval(interval);
  }, [isRunning, sessionStartedAtMs, lapStartedAtMs]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (
        isRunning &&
        prevState === 'active' &&
        (nextState === 'inactive' || nextState === 'background')
      ) {
        setIsResumeRequired(true);
      }

      if (
        isRunning &&
        sessionStartedAtMs &&
        lapStartedAtMs &&
        (prevState === 'inactive' || prevState === 'background') &&
        nextState === 'active'
      ) {
        const now = Date.now();
        setElapsedTotalMs(now - sessionStartedAtMs);
        setElapsedLapMs(now - lapStartedAtMs);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isRunning, sessionStartedAtMs, lapStartedAtMs]);

  const handleStart = () => {
    const start = Date.now();
    setSessionStartedAtMs(start);
    setLapStartedAtMs(start);
    setElapsedTotalMs(0);
    setElapsedLapMs(0);
    setLapsMs([]);
    setShowPreview(false);
    setIsResumeRequired(false);
    setIsRunning(true);
  };

  const handleLap = () => {
    if (!isRunning || !lapStartedAtMs || !sessionStartedAtMs) {
      return;
    }

    const now = Date.now();
    const split = now - lapStartedAtMs;
    if (split <= 0) {
      return;
    }

    // Keep stored laps in chronological order for compatibility with history/detail screens.
    setLapsMs((prev) => [...prev, split]);
    setLapStartedAtMs(now);
    setElapsedTotalMs(now - sessionStartedAtMs);
    setElapsedLapMs(0);

    lapFlashOpacity.stopAnimation();
    lapFlashOpacity.setValue(0.35);
    Animated.timing(lapFlashOpacity, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const handleStop = async () => {
    if (!isRunning || !sessionStartedAtMs || !lapStartedAtMs) {
      return;
    }

    const ended = Date.now();
    const total = ended - sessionStartedAtMs;
    const currentLap = ended - lapStartedAtMs;
    const allLaps = currentLap > 0 ? [...lapsMs, currentLap] : lapsMs;

    const workout: Workout = {
      id: `${sessionStartedAtMs}-${Math.random().toString(36).slice(2, 8)}`,
      startedAt: new Date(sessionStartedAtMs).toISOString(),
      endedAt: new Date(ended).toISOString(),
      totalMs: total,
      lapMs: allLaps,
    };

    await saveWorkout(workout);

    setIsRunning(false);
    setSessionStartedAtMs(null);
    setLapStartedAtMs(null);
    setElapsedTotalMs(0);
    setElapsedLapMs(0);
    setLapsMs([]);
    setShowPreview(false);
    setIsResumeRequired(false);
  };

  const isCameraRunning = isRunning && isGranted && !isResumeRequired;

  if (!isRunning) {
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
      <View style={styles.sessionRoot}>
        {showPreview ? <View style={styles.cameraPreviewMock} /> : null}

        <View
          style={[
            styles.activeContainer,
            showPreview ? styles.previewActiveOverlay : styles.previewHiddenOverlay,
          ]}>
          <Animated.View pointerEvents="none" style={[styles.lapFlashOverlay, { opacity: lapFlashOpacity }]} />
          <View style={styles.topRow}>
            <Pressable style={styles.previewButton} onPress={() => setShowPreview((prev) => !prev)}>
              <VeloxText tone="muted" weight="medium" style={styles.previewButtonText}>
                Preview {showPreview ? 'ON' : 'OFF'}
              </VeloxText>
            </Pressable>
            {isCameraRunning ? (
              <View style={styles.recIndicator}>
                <View style={styles.recDot} />
                <VeloxText weight="medium" style={styles.recText}>
                  REC
                </VeloxText>
              </View>
            ) : null}
          </View>

          {isResumeRequired ? (
            <View style={styles.resumeCard}>
              <VeloxText tone="muted" style={styles.resumeText}>
                Camera paused in background.
              </VeloxText>
              <Pressable style={styles.resumeButton} onPress={() => setIsResumeRequired(false)}>
                <VeloxText weight="medium">Resume</VeloxText>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.metricBlock}>
            <VeloxText tone="muted" style={styles.metricLabel}>
              Current Lap
            </VeloxText>
            <VeloxText tabular weight="bold" style={styles.primaryTimer}>
              {formatDuration(elapsedLapMs)}
            </VeloxText>
          </View>

          <View style={styles.metricBlock}>
            <VeloxText tone="muted" style={styles.metricLabel}>
              Total Time
            </VeloxText>
            <VeloxText tabular weight="medium" style={styles.secondaryTimer}>
              {formatDuration(elapsedTotalMs)}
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

          <View style={styles.previousLapsSection}>
            <VeloxText tone="muted" style={styles.sectionLabel}>
              Previous Laps
            </VeloxText>
            <LapList lapsMs={lapsMs} />
          </View>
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
    paddingTop: 12,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  sessionRoot: {
    flex: 1,
  },
  cameraPreviewMock: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#111115',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  previewButton: {
    borderWidth: 1,
    borderColor: '#2A2A2E',
    borderRadius: 10,
    minHeight: 38,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewButtonText: {
    fontSize: 13,
  },
  previewHiddenOverlay: {
    backgroundColor: VeloxColors.matteBlack,
  },
  previewActiveOverlay: {
    backgroundColor: 'rgba(11,11,13,0.42)',
  },
  lapFlashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F5F5F5',
    zIndex: 10,
  },
  recIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D84C4C',
  },
  recText: {
    fontSize: 12,
    letterSpacing: 0.8,
  },
  resumeCard: {
    borderWidth: 1,
    borderColor: '#2A2A2E',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(11,11,13,0.82)',
  },
  resumeText: {
    marginBottom: 8,
  },
  resumeButton: {
    minHeight: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2A2A2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricBlock: {
    alignItems: 'center',
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 14,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  primaryTimer: {
    fontSize: 70,
    lineHeight: 80,
    color: VeloxColors.electricLime,
  },
  secondaryTimer: {
    fontSize: 36,
    lineHeight: 44,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 2,
    marginBottom: 10,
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
  previousLapsSection: {
    flex: 1,
    minHeight: 0,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
