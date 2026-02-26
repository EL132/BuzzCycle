import { Pressable, StyleSheet, View } from 'react-native';

import { VeloxColors } from '@/constants/theme';
import { Workout } from '@/types/workout';
import { formatDuration, formatWorkoutDate } from '@/utils/time';
import { VeloxText } from '@/components/velox-text';

type WorkoutCardProps = {
  workout: Workout;
  onPress: () => void;
};

export function WorkoutCard({ workout, onPress }: WorkoutCardProps) {
  const bestLap = workout.lapMs.length ? Math.min(...workout.lapMs) : 0;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <VeloxText weight="medium" style={styles.date}>
        {formatWorkoutDate(workout.startedAt)}
      </VeloxText>

      <View style={styles.row}>
        <VeloxText tone="muted">Total</VeloxText>
        <VeloxText tabular weight="medium">
          {formatDuration(workout.totalMs)}
        </VeloxText>
      </View>

      <View style={styles.row}>
        <VeloxText tone="muted">Laps</VeloxText>
        <VeloxText tabular weight="medium">
          {workout.lapMs.length}
        </VeloxText>
      </View>

      <View style={styles.row}>
        <VeloxText tone="muted">Best Lap</VeloxText>
        <VeloxText tabular weight="medium">
          {bestLap ? formatDuration(bestLap) : '--:--.--'}
        </VeloxText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: VeloxColors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E1E22',
    padding: 16,
    gap: 10,
  },
  date: {
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
