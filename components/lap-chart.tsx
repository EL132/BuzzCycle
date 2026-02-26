import { Dimensions, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

import { VeloxColors } from '@/constants/theme';

type LapChartProps = {
  lapsMs: number[];
};

export function LapChart({ lapsMs }: LapChartProps) {
  const chartWidth = Math.max(260, Dimensions.get('window').width - 32);
  const labels = lapsMs.map((_, idx) => `${idx + 1}`);
  const data = lapsMs.map((ms) => Number((ms / 1000).toFixed(2)));

  return (
    <View>
      <LineChart
        data={{
          labels,
          datasets: [{ data }],
        }}
        width={chartWidth}
        height={220}
        yAxisSuffix="s"
        withInnerLines
        withOuterLines={false}
        withVerticalLines={false}
        chartConfig={{
          backgroundColor: VeloxColors.card,
          backgroundGradientFrom: VeloxColors.card,
          backgroundGradientTo: VeloxColors.card,
          decimalPlaces: 2,
          color: (opacity = 1) =>
            `rgba(180, 240, 0, ${Math.max(0.3, opacity).toString()})`,
          labelColor: () => VeloxColors.offWhite,
          propsForDots: {
            r: '3',
            strokeWidth: '1',
            stroke: VeloxColors.electricLime,
          },
        }}
        bezier={false}
        style={{ borderRadius: 12 }}
      />
    </View>
  );
}
