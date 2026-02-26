import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LapChart } from '@/components/lap-chart';
import { VeloxText } from '@/components/velox-text';
import { WorkoutCard } from '@/components/workout-card';
import { VeloxColors } from '@/constants/theme';
import { Workout } from '@/types/workout';
import { formatDuration } from '@/utils/time';
import { getWorkouts } from '@/utils/workouts-storage';

export default function WorkoutsScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null);

  const selectedWorkout = useMemo(
    () => workouts.find((w) => w.id === selectedWorkoutId) ?? null,
    [selectedWorkoutId, workouts]
  );

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const load = async () => {
        const next = await getWorkouts();
        if (isMounted) {
          setWorkouts(next);
        }
      };

      void load();

      return () => {
        isMounted = false;
      };
    }, [])
  );

  if (!workouts.length) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.emptyContainer}>
          <VeloxText tone="muted" style={styles.emptyText}>
            No workouts yet.
          </VeloxText>
        </View>
      </SafeAreaView>
    );
  }

  if (selectedWorkout) {
    const laps = selectedWorkout.lapMs;
    const total = selectedWorkout.totalMs;
    const avg = laps.length ? Math.round(total / laps.length) : 0;
    const best = laps.length ? Math.min(...laps) : 0;
    const worst = laps.length ? Math.max(...laps) : 0;

    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.detailContainer}>
          <Pressable onPress={() => setSelectedWorkoutId(null)} style={styles.backButton}>
            <VeloxText tone="accent" weight="medium">
              Back
            </VeloxText>
          </Pressable>

          <VeloxText weight="bold" style={styles.detailTitle}>
            Workout Detail
          </VeloxText>

          <View style={styles.summaryCard}>
            <StatRow label="Total Time" value={formatDuration(total)} />
            <StatRow label="Avg Lap" value={avg ? formatDuration(avg) : '--:--.--'} />
            <StatRow label="Best Lap" value={best ? formatDuration(best) : '--:--.--'} />
            <StatRow label="Worst Lap" value={worst ? formatDuration(worst) : '--:--.--'} />
          </View>

          <View style={styles.chartWrap}>
            <VeloxText tone="muted" style={styles.sectionLabel}>
              Lap Graph
            </VeloxText>
            <LapChart lapsMs={laps} />
          </View>

          <View style={styles.summaryCard}>
            <VeloxText tone="muted" style={styles.sectionLabel}>
              Splits
            </VeloxText>
            {laps.map((lap, idx) => (
              <View key={`${selectedWorkout.id}-${idx}`} style={styles.splitRow}>
                <VeloxText tone="muted">Lap {idx + 1}</VeloxText>
                <VeloxText tabular>{formatDuration(lap)}</VeloxText>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.listContainer}>
        {workouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            onPress={() => setSelectedWorkoutId(workout.id)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.splitRow}>
      <VeloxText tone="muted">{label}</VeloxText>
      <VeloxText tabular>{value}</VeloxText>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: VeloxColors.matteBlack,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 18,
  },
  listContainer: {
    backgroundColor: VeloxColors.matteBlack,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  detailContainer: {
    backgroundColor: VeloxColors.matteBlack,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  detailTitle: {
    fontSize: 24,
    marginBottom: 2,
  },
  summaryCard: {
    backgroundColor: VeloxColors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E1E22',
    padding: 14,
    gap: 10,
  },
  chartWrap: {
    backgroundColor: VeloxColors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E1E22',
    padding: 10,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
