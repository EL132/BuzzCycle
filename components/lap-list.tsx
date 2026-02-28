import { FlatList, StyleSheet, View } from 'react-native';

import { VeloxText } from '@/components/velox-text';
import { VeloxColors } from '@/constants/theme';
import { formatDuration } from '@/utils/time';

type LapListProps = {
  lapsMs: number[];
};

type LapItem = {
  key: string;
  lapNumber: number;
  durationMs: number;
};

export function LapList({ lapsMs }: LapListProps) {
  const data: LapItem[] = lapsMs
    .map((durationMs, idx) => ({
      key: `${idx}-${durationMs}`,
      lapNumber: idx + 1,
      durationMs,
    }))
    .reverse();

  if (!data.length) {
    return (
      <View style={styles.emptyWrap}>
        <VeloxText tone="muted">No completed laps yet.</VeloxText>
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.key}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <VeloxText tone="muted">Lap {item.lapNumber}</VeloxText>
          <VeloxText tabular>{formatDuration(item.durationMs)}</VeloxText>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    gap: 10,
    paddingBottom: 8,
  },
  row: {
    backgroundColor: VeloxColors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E1E22',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emptyWrap: {
    borderWidth: 1,
    borderColor: '#2A2A2E',
    borderRadius: 10,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
