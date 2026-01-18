import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-gifted-charts';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';

import { usePlayerStats } from '@/hooks/usePlayerStats';

const teams = [
  { id: 'any', name: 'Any Opponent' },
  { id: 1, name: 'Atlanta Hawks' },
  { id: 2, name: 'Boston Celtics' },
  { id: 3, name: 'Brooklyn Nets' },
  { id: 4, name: 'Charlotte Hornets' },
  { id: 5, name: 'Chicago Bulls' },
  { id: 6, name: 'Cleveland Cavaliers' },
  { id: 7, name: 'Dallas Mavericks' },
  { id: 8, name: 'Denver Nuggets' },
  { id: 9, name: 'Detroit Pistons' },
  { id: 10, name: 'Golden State Warriors' },
  { id: 11, name: 'Houston Rockets' },
  { id: 12, name: 'Indiana Pacers' },
  { id: 13, name: 'Los Angeles Clippers' },
  { id: 14, name: 'Los Angeles Lakers' },
  { id: 15, name: 'Memphis Grizzlies' },
  { id: 16, name: 'Miami Heat' },
  { id: 17, name: 'Milwaukee Bucks' },
  { id: 18, name: 'Minnesota Timberwolves' },
  { id: 19, name: 'New Orleans Pelicans' },
  { id: 20, name: 'New York Knicks' },
  { id: 21, name: 'Oklahoma City Thunder' },
  { id: 22, name: 'Orlando Magic' },
  { id: 23, name: 'Philadelphia 76ers' },
  { id: 24, name: 'Phoenix Suns' },
  { id: 25, name: 'Portland Trail Blazers' },
  { id: 26, name: 'Sacramento Kings' },
  { id: 27, name: 'San Antonio Spurs' },
  { id: 28, name: 'Toronto Raptors' },
  { id: 29, name: 'Utah Jazz' },
  { id: 30, name: 'Washington Wizards' },
];

const STAT_LIMITS = {
  points: { minMax: 30, step: 10 },
  rebounds: { minMax: 15, step: 5 },
  assists: { minMax: 12, step: 4 },
};

export default function PlayerFiltersChart() {
  const params = useLocalSearchParams();
  const playerId = Number(params.id);
  const router = useRouter();

  const { games, loading, error } = usePlayerStats(playerId);

  const [stat, setStat] = useState<'points' | 'assists' | 'rebounds'>('points');
  const [range, setRange] = useState<'Season' | 'Last 5' | 'Last 10'>('Last 10');
  const [projection, setProjection] = useState('20.5');

  const [location, setLocation] = useState<'any' | 'home' | 'away'>('any');
  const [opponent, setOpponent] = useState<'any' | number>('any');
  const [rest, setRest] = useState<'any' | 'rested' | 'b2b'>('any');
  const [margin, setMargin] =
    useState<'any' | 'close' | 'moderate' | 'blowout'>('any');

  const sortedGames = useMemo(() => {
    return [...games].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [games]);

  const filteredGames = useMemo(() => {
    let data = sortedGames;

    if (location !== 'any') data = data.filter(g => g.homeAway === location);
    if (opponent !== 'any') data = data.filter(g => g.opponentId === opponent);
    if (rest !== 'any') data = data.filter(g => g.rest === rest);
    if (margin !== 'any') data = data.filter(g => g.margin === margin);

    data = data.filter(g => g.minutesPlayed > 0);

    if (range === 'Last 5') data = data.slice(-5);
    if (range === 'Last 10') data = data.slice(-10);

    return data;
  }, [sortedGames, range, location, opponent, rest, margin]);

  const proj = useMemo(() => parseFloat(projection), [projection]);

  const barData = useMemo(() => {
    return filteredGames.map(g => {
      const value = g[stat];
      const isHit = !Number.isNaN(proj) ? value >= proj : true;

      return {
        value,
        label: g.game,
        frontColor: isHit ? '#22C55E' : '#EF4444',
      };
    });
  }, [filteredGames, stat, proj]);

  const hits = filteredGames.filter(g => g[stat] >= proj).length;

  const axisConfig = useMemo(() => {
    const values = filteredGames.map(g => g[stat]);
    const maxDataValue = Math.max(...values, Number.isNaN(proj) ? 0 : proj);
    const { minMax, step } = STAT_LIMITS[stat];

    const paddedMax = Math.max(
      minMax,
      Math.ceil((maxDataValue + step) / step) * step
    );

    return {
      maxValue: paddedMax,
      stepValue: step,
      sections: paddedMax / step,
    };
  }, [filteredGames, stat, proj]);

  const renderTooltip = useCallback((item: any) => {
    return (
      <View style={styles.tooltip}>
        <Text style={styles.tooltipText}>{item?.value}</Text>
      </View>
    );
  }, []);

  if (!params.id) return null;

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.centerText}>Loading player stats…</Text>
      </SafeAreaView>
    );
  }

  if (error || !games.length) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.centerMuted}>
          No game data available for this player
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Player Trends</Text>

        <Text style={styles.sectionLabel}>Stat</Text>
        <View style={styles.pillRow}>
          <Pill active={stat === 'points'} onPress={() => setStat('points')}>points</Pill>
          <Pill active={stat === 'assists'} onPress={() => setStat('assists')}>assists</Pill>
          <Pill active={stat === 'rebounds'} onPress={() => setStat('rebounds')}>rebounds</Pill>
        </View>

        <Text style={styles.sectionLabel}>Range</Text>
        <View style={styles.pillRow}>
          {['Season', 'Last 10', 'Last 5'].map(v => (
            <Pill key={v} active={range === v} onPress={() => setRange(v as any)}>
              {v}
            </Pill>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Location</Text>
        <View style={styles.pillRow}>
          {['any', 'home', 'away'].map(v => (
            <Pill key={v} active={location === v} onPress={() => setLocation(v as any)}>
              {v}
            </Pill>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Opponent</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={opponent}
            onValueChange={setOpponent}
            dropdownIconColor="#fff"
            style={styles.picker}
          >
            {teams.map(team => (
              <Picker.Item
                key={team.id}
                label={team.name}
                value={team.id}
                color="#fff"
              />
            ))}
          </Picker>
        </View>

        <Text style={styles.sectionLabel}>Rest</Text>
        <View style={styles.pillRow}>
          {['any', 'rested', 'b2b'].map(v => (
            <Pill key={v} active={rest === v} onPress={() => setRest(v as any)}>
              {v}
            </Pill>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Game Margin</Text>
        <View style={styles.pillRow}>
          {['any', 'close', 'moderate', 'blowout'].map(v => (
            <Pill key={v} active={margin === v} onPress={() => setMargin(v as any)}>
              {v}
            </Pill>
          ))}
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>
            {stat.toUpperCase()} · Line {projection}
          </Text>

          <Text style={styles.hitRate}>
            Hit Rate: {hits}/{filteredGames.length}
          </Text>

          <View style={styles.chartRow}>
            <View style={styles.yAxis}>
              {Array.from({ length: axisConfig.sections + 1 })
                .map((_, i) => axisConfig.maxValue - i * axisConfig.stepValue)
                .map(v => (
                  <Text key={v} style={styles.yAxisLabel}>{v}</Text>
                ))}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                key={`${stat}-${range}-${location}-${margin}-${opponent}-${rest}-${projection}`}
                data={barData}
                height={240}
                barWidth={28}
                spacing={14}
                roundedTop
                hideYAxisText
                yAxisThickness={0}
                xAxisThickness={1}
                xAxisLabelTextStyle={{ color: '#fff', fontSize: 11 }}
                maxValue={axisConfig.maxValue}
                stepValue={axisConfig.stepValue}
                noOfSections={axisConfig.sections}
                referenceLine1Position={!Number.isNaN(proj) ? proj : undefined}
                referenceLine1Color="#FACC15"
                referenceLine1Type="dashed"
                referenceLine1Thickness={3}
                isAnimated
                disableScroll
                focusBarOnPress
                renderTooltip={renderTooltip}
                leftShiftForTooltip={6}
                leftShiftForLastIndexTooltip={20}
              />
            </ScrollView>
          </View>
        </View>

        <View style={styles.lineRow}>
          <Text style={styles.lineLabel}>Line</Text>
          <TextInput
            value={projection}
            onChangeText={setProjection}
            keyboardType="decimal-pad"
            style={styles.lineInput}
          />
        </View>

      <Pressable
        style={styles.marketButton}
        onPress={() =>
          router.push({
            pathname: `/market/${playerId}/odds`,
            params: {
              name: params.name as string,
              prop: stat,
            },
          })
        }
      >
        <Text style={styles.marketButtonText}>View Live Odds</Text>
      </Pressable>



      </ScrollView>
    </SafeAreaView>
  );
}

const Pill = ({ children, active, onPress }: any) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.pill,
      { backgroundColor: active ? '#22C55E' : '#1f2933' },
    ]}
  >
    <Text style={{ color: active ? '#000' : '#fff', fontWeight: '600' }}>
      {String(children).toUpperCase()}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#071023' },
  page: { padding: 16, paddingBottom: 160 },

  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },

  centerText: { color: '#fff', textAlign: 'center', marginTop: 40 },
  centerMuted: { color: '#9ca3af', textAlign: 'center', marginTop: 40 },

  sectionLabel: {
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 18,
    marginBottom: 6,
    textTransform: 'uppercase',
  },

  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    marginBottom: 8,
  },

  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },

  pickerWrapper: {
    backgroundColor: '#071023',
    borderRadius: 12,
    marginHorizontal: 24,
    marginBottom: 12,
    height: 56,
    overflow: 'hidden',
    justifyContent: 'center',
  },

  picker: { color: '#fff' },

  chartCard: {
    backgroundColor: '#0b1720',
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
  },

  chartTitle: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  hitRate: { color: '#22C55E', textAlign: 'center', marginBottom: 8 },

  chartRow: { flexDirection: 'row', alignItems: 'flex-start' },

  yAxis: {
    width: 38,
    height: 240,
    justifyContent: 'space-between',
    paddingVertical: 8,
    marginRight: 4,
  },

  yAxisLabel: { color: '#9ca3af', fontSize: 11, textAlign: 'right' },

  lineRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  lineLabel: { color: '#fff', marginRight: 8 },

  lineInput: {
    backgroundColor: '#0b1720',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    color: '#fff',
    width: 70,
    textAlign: 'center',
  },

  marketButton: {
    marginTop: 12,
    alignSelf: 'center',
    backgroundColor: '#FACC15',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },

  marketButtonText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 14,
  },

  tooltip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#111827',
  },

  tooltipText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});
