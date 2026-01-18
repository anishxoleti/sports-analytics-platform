import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { usePlayerPropOdds } from '@/hooks/usePlayerPropOdds';
import type { PropStat } from '@/types/odds';

const params = useLocalSearchParams();

console.log('ODDS PARAMS RAW:', params);

function formatStat(stat: string) {
  return stat.replace(/_/g, ' ').toUpperCase();
}

export default function PlayerOdds() {
  const router = useRouter();

  const { id, name, prop } = useLocalSearchParams<{
    id: string;
    name: string;
    prop: PropStat;
  }>();

  const {
    data: odds,
    loading,
    error,
  } = usePlayerPropOdds(id, name, prop);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.centerText}>Loading market…</Text>
      </SafeAreaView>
    );
  }

  if (error || !odds) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.centerText}>
          Unable to load market data
        </Text>
      </SafeAreaView>
    );
  }

  if (odds.books.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </Pressable>

        {/* Player + prop stay in normal position */}
        <Text style={styles.player}>{odds.playerName}</Text>
        <Text style={styles.propType}>
          {formatStat(odds.stat)}
        </Text>

        <Text style={styles.noOddsText}>
          Market Odds Not Available Yet
        </Text>
      </SafeAreaView>
    );
  }

  const evColor =
    odds.expectedValuePct > 0
      ? '#22C55E'
      : odds.expectedValuePct < 0
      ? '#EF4444'
      : '#9CA3AF';

  const isLineUp =
    odds.openedLine !== null &&
    odds.currentLine > odds.openedLine;

  return (
    <SafeAreaView style={styles.safe}>
      <Pressable onPress={() => router.back()} hitSlop={10}>
        <Ionicons name="chevron-back" size={24} color="#fff" />
      </Pressable>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.player}>{odds.playerName}</Text>
        <Text style={styles.propType}>
          {formatStat(odds.stat)}
        </Text>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>
            Market Average Consensus
          </Text>
          <Text style={styles.subtle}>
            Average line & odds across sportsbooks
          </Text>

          <View style={styles.row}>
            <Text style={styles.label}>Line</Text>
            <Text style={styles.value}>
              {odds.consensusLine}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Odds</Text>
            <Text style={styles.value}>
              {odds.consensusOdds}
            </Text>
          </View>
        </View>

        {odds.openedLine !== null && (
          <View style={styles.block}>
            <Text style={styles.blockTitle}>
              Line Movement
            </Text>
            <Text style={styles.subtle}>
              Market line shift since opening
            </Text>

            <View style={styles.row}>
              <Text style={styles.label}>Opened</Text>
              <Text style={styles.value}>
                {odds.openedLine}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Current</Text>
              <Text
                style={[
                  styles.value,
                  { color: isLineUp ? '#22C55E' : '#EF4444' },
                ]}
              >
                {odds.currentLine} {isLineUp ? '↑' : '↓'}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.block}>
          <Text style={styles.blockTitle}>
            Best Available Line
          </Text>
          <Text style={styles.subtle}>
            Most favorable line currently offered across the market
          </Text>

          <View style={styles.bookRow}>
            <Text style={styles.bookLine}>
              O {odds.currentLine}
            </Text>
            <Text style={styles.bookOdds}>
              {odds.consensusOdds}
            </Text>
          </View>
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Fair Odds</Text>
          <Text style={styles.subtle}>
            Represents the true market price — De-Vigged
          </Text>

          <Text style={styles.value}>
            O {odds.currentLine} → {odds.fairOdds}
          </Text>
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>
            Expected Value
          </Text>
          <Text style={styles.subtle}>
            Indicates whether the odds offer long-term
            value compared to the market
          </Text>

          <Text style={[styles.ev, { color: evColor }]}>
            {odds.expectedValuePct > 0 ? '+' : ''}
            {odds.expectedValuePct.toFixed(1)}%
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#071023',
    padding: 16,
  },

  centerText: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 40,
  },

  noOddsText: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 24,
  },

  player: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 12,
  },

  propType: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 16,
  },

  subtle: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 10,
  },

  block: {
    backgroundColor: '#0B1720',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },

  blockTitle: {
    color: '#fff',
    fontWeight: '700',
    marginBottom: 4,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },

  label: {
    color: '#9CA3AF',
  },

  value: {
    color: '#fff',
    fontWeight: '600',
  },

  bookRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },

  bookLine: {
    color: '#22C55E',
    width: 70,
    textAlign: 'center',
    fontWeight: '700',
  },

  bookOdds: {
    color: '#22C55E',
    width: 70,
    textAlign: 'right',
    fontWeight: '700',
  },

  ev: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
});
