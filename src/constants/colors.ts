// ─────────────────────────────────────────────────────────────────────────────
// MyHealth – Color palette
// Wellness / clinical theme: calm blues, soft greens, warm highlights
// ─────────────────────────────────────────────────────────────────────────────

export const Colors = {
  // Brand primaries
  primary: '#3B82F6',       // calm blue
  primaryDark: '#1D4ED8',
  primaryLight: '#DBEAFE',
  primaryMid: '#93C5FD',

  secondary: '#10B981',     // health green
  secondaryDark: '#059669',
  secondaryLight: '#D1FAE5',

  accent: '#8B5CF6',        // soft purple – medicines
  accentLight: '#EDE9FE',

  // Semantic colors
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  success: '#10B981',
  successLight: '#D1FAE5',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  // Backgrounds
  background: '#F0F4FF',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.45)',

  // Borders
  border: '#E2E8F0',
  borderLight: '#F1F5F9',

  // Text
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textOnPrimary: '#FFFFFF',

  // Tab bar
  tabActive: '#3B82F6',
  tabInactive: '#94A3B8',
  tabBar: '#FFFFFF',

  // Health indicator colors
  bpNormal: '#10B981',
  bpElevated: '#F59E0B',
  bpHigh1: '#F97316',
  bpHigh2: '#EF4444',
  bpCrisis: '#7F1D1D',

  bmiUnderweight: '#3B82F6',
  bmiNormal: '#10B981',
  bmiOverweight: '#F59E0B',
  bmiObese: '#EF4444',

  glucoseNormal: '#10B981',
  glucosePrediabetes: '#F59E0B',
  glucoseHigh: '#EF4444',

  // Severity colors
  severityMild: '#10B981',
  severityModerate: '#F59E0B',
  severitySevere: '#EF4444',
  severityCritical: '#7C3AED',

  // Chart colors
  chartBlue: '#3B82F6',
  chartGreen: '#10B981',
  chartPurple: '#8B5CF6',
  chartOrange: '#F97316',
  chartRed: '#EF4444',
  chartTeal: '#14B8A6',
  chartGray: '#94A3B8',

  // Gradients (start/end as strings for ref)
  gradientPrimary: ['#3B82F6', '#1D4ED8'],
  gradientHealth: ['#10B981', '#059669'],
  gradientWarm: ['#F59E0B', '#D97706'],
} as const;

export type ColorKey = keyof typeof Colors;
