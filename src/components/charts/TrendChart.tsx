// ─────────────────────────────────────────────────────────────────────────────
// TrendChart – lightweight SVG line chart using react-native-svg
// Works offline, no external chart lib required beyond react-native-svg
// ─────────────────────────────────────────────────────────────────────────────
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import Svg, {
    Circle,
    Defs,
    Line,
    LinearGradient,
    Path,
    Polyline,
    Stop,
    Text as SvgText,
} from "react-native-svg";
import { Colors } from "../../constants/colors";
import { FontSize, Spacing } from "../../constants/theme";

export interface DataPoint {
  value: number;
  label?: string; // x-axis label
}

interface TrendChartProps {
  data: DataPoint[];
  color?: string;
  gradientColor?: string;
  width?: number;
  height?: number;
  showDots?: boolean;
  showLabels?: boolean;
  showGrid?: boolean;
  style?: ViewStyle;
  title?: string;
  unit?: string;
}

export function TrendChart({
  data,
  color = Colors.chartBlue,
  width = 280,
  height = 100,
  showDots = true,
  showLabels = false,
  showGrid = true,
  style,
  title,
  unit,
}: TrendChartProps) {
  if (!data || data.length < 2) {
    return (
      <View style={[styles.placeholder, { width, height }, style]}>
        <Text style={styles.placeholderText}>Not enough data</Text>
      </View>
    );
  }

  const paddingLeft = 8;
  const paddingRight = 8;
  const paddingTop = 12;
  const paddingBottom = showLabels ? 20 : 8;
  const chartW = width - paddingLeft - paddingRight;
  const chartH = height - paddingTop - paddingBottom;

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  // Map data → SVG coordinates
  const pts = data.map((d, i) => ({
    x: paddingLeft + (i / (data.length - 1)) * chartW,
    y: paddingTop + chartH - ((d.value - minVal) / range) * chartH,
    label: d.label ?? "",
    value: d.value,
  }));

  const polylinePoints = pts
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  // Area path (fill under line)
  const areaPath =
    `M${pts[0].x.toFixed(1)},${(paddingTop + chartH).toFixed(1)} ` +
    pts.map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") +
    ` L${pts[pts.length - 1].x.toFixed(1)},${(paddingTop + chartH).toFixed(1)} Z`;

  return (
    <View style={style}>
      {title && (
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {unit && <Text style={styles.unit}>{unit}</Text>}
        </View>
      )}
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.2" />
            <Stop offset="1" stopColor={color} stopOpacity="0.01" />
          </LinearGradient>
        </Defs>

        {/* Grid lines */}
        {showGrid && (
          <>
            <Line
              x1={paddingLeft}
              y1={paddingTop}
              x2={paddingLeft + chartW}
              y2={paddingTop}
              stroke={Colors.border}
              strokeWidth="1"
              strokeDasharray="3,3"
            />
            <Line
              x1={paddingLeft}
              y1={paddingTop + chartH / 2}
              x2={paddingLeft + chartW}
              y2={paddingTop + chartH / 2}
              stroke={Colors.border}
              strokeWidth="1"
              strokeDasharray="3,3"
            />
          </>
        )}

        {/* Area fill */}
        <Path d={areaPath} fill="url(#areaGrad)" />

        {/* Line */}
        <Polyline
          points={polylinePoints}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Dots */}
        {showDots &&
          pts.map((p, i) => (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={3}
              fill={Colors.surface}
              stroke={color}
              strokeWidth="2"
            />
          ))}

        {/* X-axis labels (every other point if many) */}
        {showLabels &&
          pts.map((p, i) => {
            if (data.length > 5 && i % 2 !== 0) return null;
            return (
              <SvgText
                key={i}
                x={p.x}
                y={height - 2}
                fontSize="9"
                fill={Colors.textMuted}
                textAnchor="middle"
              >
                {p.label}
              </SvgText>
            );
          })}
      </Svg>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DualLineChart – for Blood Pressure (systolic + diastolic)
// ─────────────────────────────────────────────────────────────────────────────
interface BPDataPoint {
  systolic: number;
  diastolic: number;
  label?: string;
}

interface BPChartProps {
  data: BPDataPoint[];
  width?: number;
  height?: number;
  style?: ViewStyle;
}

export function BPChart({
  data,
  width = 280,
  height = 100,
  style,
}: BPChartProps) {
  if (!data || data.length < 2) {
    return (
      <View style={[styles.placeholder, { width, height }, style]}>
        <Text style={styles.placeholderText}>Not enough data</Text>
      </View>
    );
  }

  const pad = { left: 8, right: 8, top: 10, bottom: 8 };
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;

  const allVals = [
    ...data.map((d) => d.systolic),
    ...data.map((d) => d.diastolic),
  ];
  const minVal = Math.min(...allVals);
  const maxVal = Math.max(...allVals);
  const range = maxVal - minVal || 1;

  function toPoint(val: number, i: number) {
    return {
      x: pad.left + (i / (data.length - 1)) * chartW,
      y: pad.top + chartH - ((val - minVal) / range) * chartH,
    };
  }

  const sysPts = data.map((d, i) => toPoint(d.systolic, i));
  const diaPts = data.map((d, i) => toPoint(d.diastolic, i));

  const sysPolyline = sysPts
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const diaPolyline = diaPts
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <View style={style}>
      <Svg width={width} height={height}>
        <Polyline
          points={sysPolyline}
          fill="none"
          stroke={Colors.danger}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Polyline
          points={diaPolyline}
          fill="none"
          stroke={Colors.chartBlue}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {sysPts.map((p, i) => (
          <Circle
            key={`s${i}`}
            cx={p.x}
            cy={p.y}
            r={2.5}
            fill={Colors.surface}
            stroke={Colors.danger}
            strokeWidth="2"
          />
        ))}
        {diaPts.map((p, i) => (
          <Circle
            key={`d${i}`}
            cx={p.x}
            cy={p.y}
            r={2.5}
            fill={Colors.surface}
            stroke={Colors.chartBlue}
            strokeWidth="2"
          />
        ))}
      </Svg>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { backgroundColor: Colors.danger }]}
          />
          <Text style={styles.legendLabel}>Systolic</Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { backgroundColor: Colors.chartBlue }]}
          />
          <Text style={styles.legendLabel}>Diastolic</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.borderLight,
    borderRadius: 8,
  },
  placeholderText: { fontSize: FontSize.xs, color: Colors.textMuted },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  title: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  unit: { fontSize: FontSize.xs, color: Colors.textMuted },
  legend: { flexDirection: "row", gap: Spacing.md, marginTop: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
});
