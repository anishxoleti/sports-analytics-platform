import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

import { parseQuestion } from '@/lib/ai/parseQuestion';
import { runQuery } from '@/lib/orchestration/runQuery';
import type { AIResponse } from '@/types/ai';

export default function AIScreen() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onAsk() {
    if (!input.trim()) return;

    try {
      setLoading(true);
      setError(null);
      setResponse(null);

       const parsed = await parseQuestion(input.trim());
          console.log('[UI parsedQuery]', parsed);
      const result = await runQuery(parsed);

      setResponse(result);
    } catch (e) {
      console.error(e);
      setError('Unable to analyze question.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Ask the AI</Text>
        <Text style={styles.subtitle}>
          Ask any NBA stat question in plain English
        </Text>

        <TextInput
          style={styles.input}
          placeholder="e.g. LeBron average points vs Cavs in 2024"
          placeholderTextColor="#94a3b8"
          value={input}
          onChangeText={setInput}
          multiline
        />

        <Pressable
          style={[
            styles.askButton,
            loading && { opacity: 0.6 },
          ]}
          onPress={onAsk}
          disabled={loading}
        >
          <Text style={styles.askButtonText}>
            {loading ? 'Analyzing…' : 'Ask'}
          </Text>
        </Pressable>

        {/* ---------- RESPONSE ---------- */}
        {response && (
          <View style={styles.responseCard}>
            <Text style={styles.responseTitle}>
              {response.title}
            </Text>

            {response.summary && (
              <Text style={styles.responseText}>
                {response.summary}
              </Text>
            )}

            {response.mode === 'direct' && response.stats && (
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Average</Text>
                <Text style={styles.statValue}>
                  {response.stats.average}
                </Text>
              </View>
            )}

            {response.sampleSize !== undefined && (
              <Text style={styles.sampleSize}>
                Sample size: {response.sampleSize} games
              </Text>
            )}

            {response.mode === 'explanation_only' &&
              response.explanation && (
                <Text style={styles.explanation}>
                  {response.explanation}
                </Text>
              )}
          </View>
        )}

        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#071023',
  },

  container: {
    padding: 16,
    paddingBottom: 60,
  },

  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 8,
  },

  subtitle: {
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 18,
  },

  input: {
    backgroundColor: '#0b1720',
    borderRadius: 14,
    padding: 14,
    color: '#fff',
    minHeight: 70,
    marginBottom: 12,
  },

  askButton: {
    backgroundColor: '#22C55E',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },

  askButtonText: {
    color: '#000',
    fontWeight: '800',
    fontSize: 16,
  },

  responseCard: {
    backgroundColor: '#0b1720',
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
  },

  responseTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },

  responseText: {
    color: '#e5e7eb',
    fontSize: 14,
    marginBottom: 12,
  },

  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  statLabel: {
    color: '#9ca3af',
  },

  statValue: {
    color: '#22C55E',
    fontWeight: '700',
  },

  sampleSize: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 6,
  },

  explanation: {
    color: '#cbd5e1',
    fontSize: 14,
    marginTop: 8,
  },

  errorText: {
    color: '#ef4444',
    textAlign: 'center',
    marginTop: 12,
  },
});
