import * as React from 'react';
import { LayoutChangeEvent, View } from 'react-native';

import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import theme from '~/app/theme';
import type { AveragePoint } from '~/framework/modules/edificepronote/utils/averages';
import { formatShortDate } from '~/framework/modules/edificepronote/utils/format';

const TWENTY = 20;
const HEIGHT = 180;
const MARGIN = { bottom: 28, left: 28, right: 12, top: 12 };
const Y_TICKS = [0, 5, 10, 15, 20];
const DOT_RADIUS = 4;
const TICK_GAP = 6;
const TICK_FONT_SIZE = 11;
const LINE_WIDTH = 2;
const AREA_OPACITY = 0.12;

type AverageChartProps = { points: AveragePoint[]; label: string };

// Single series: the card title names it, so no legend; the value list below the chart holds every point.
export const AverageChart = ({ label, points }: AverageChartProps) => {
  const [width, setWidth] = React.useState(0);
  const handleLayout = React.useCallback((event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width), []);
  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const times = points.map(({ date }) => new Date(date).getTime());
  const first = times[0];
  const span = times[times.length - 1] - first;
  const lastIndex = points.length - 1;

  const xOf = (index: number) => MARGIN.left + (span === 0 ? plotWidth / 2 : ((times[index] - first) / span) * plotWidth);
  const yOf = (value: number) => MARGIN.top + plotHeight * (1 - value / TWENTY);

  const line = points.map(({ value }, index) => `${index ? 'L' : 'M'}${xOf(index)},${yOf(value)}`).join(' ');
  const area = `${line} L${xOf(lastIndex)},${yOf(0)} L${xOf(0)},${yOf(0)} Z`;
  const color = theme.palette.primary.regular.toString();
  const tickColor = theme.ui.text.light.toString();

  return (
    <View onLayout={handleLayout} accessible accessibilityRole="image" accessibilityLabel={label}>
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {Y_TICKS.map(tick => (
            <React.Fragment key={tick}>
              <Line
                x1={MARGIN.left}
                x2={width - MARGIN.right}
                y1={yOf(tick)}
                y2={yOf(tick)}
                stroke={theme.palette.grey.cloudy.toString()}
              />
              <SvgText
                x={MARGIN.left - TICK_GAP}
                y={yOf(tick) + TICK_FONT_SIZE / 3}
                fill={tickColor}
                fontSize={TICK_FONT_SIZE}
                textAnchor="end">
                {tick}
              </SvgText>
            </React.Fragment>
          ))}
          <SvgText x={xOf(0)} y={HEIGHT - TICK_GAP} fill={tickColor} fontSize={TICK_FONT_SIZE} textAnchor="start">
            {formatShortDate(points[0].date)}
          </SvgText>
          <SvgText x={xOf(lastIndex)} y={HEIGHT - TICK_GAP} fill={tickColor} fontSize={TICK_FONT_SIZE} textAnchor="end">
            {formatShortDate(points[lastIndex].date)}
          </SvgText>
          <Path d={area} fill={color} fillOpacity={AREA_OPACITY} />
          <Path d={line} fill="none" stroke={color} strokeWidth={LINE_WIDTH} />
          <Circle cx={xOf(lastIndex)} cy={yOf(points[lastIndex].value)} r={DOT_RADIUS} fill={color} />
        </Svg>
      ) : null}
    </View>
  );
};
