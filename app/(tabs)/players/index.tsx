import { View, Text, TextInput, FlatList, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { usePlayers } from '@/hooks/usePlayers';

export default function PlayersIndex() {
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const { players, loading } = usePlayers(search);

  const startSearch = (text: string) => {
    setSearch(text);
    setIsSearching(text.length > 0);
  };

  const cancelSearch = () => {
    setSearch('');
    setIsSearching(false);
  };

  const goToPlayer = (player: any) => {
    router.push({
      pathname: '/(tabs)/players/[id]',
      params: {
        id: String(player.id),
        name: `${player.first_name} ${player.last_name}`,
      },
    });
  };


  const renderPlayer = ({ item }: any) => (
   <Pressable style={styles.card} onPress={() => goToPlayer(item)}>
      <Text style={styles.playerName}>
        {item.first_name} {item.last_name}
      </Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      {!isSearching && <View style={styles.topSpacer} />}

      {!isSearching && (
        <Text style={styles.header}>Explore Players</Text>
      )}

      <View style={[styles.searchBlock, isSearching && styles.searchBlockSearching]}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search players"
            placeholderTextColor="#cbd5e1"
            value={search}
            onChangeText={startSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />

          {isSearching && (
            <Pressable onPress={cancelSearch}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          )}
        </View>

        {!isSearching && (
          <Text style={styles.helperText}>
            Search by first or last name to view player stats
          </Text>
        )}
      </View>

      {!isSearching && <View style={styles.bottomSpacer} />}

      {isSearching && (
        <>
          {loading ? (
            <Text style={styles.noResults}>Searching…</Text>
          ) : players.length === 0 ? (
            <Text style={styles.noResults}>No players found</Text>
          ) : (
            <FlatList
              data={players}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderPlayer}
              contentContainerStyle={{ paddingTop: 12, paddingBottom: 30 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: '#0D1F3C',
  },

  topSpacer: { flex: 0.8 },
  bottomSpacer: { flex: 1.6 },

  header: {
    fontSize: 36,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 18,
  },

  searchBlock: { marginBottom: 10 },
  searchBlockSearching: { marginTop: 60 },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  searchInput: {
    flex: 1,
    backgroundColor: '#1B2A4A',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 16,
    fontSize: 16,
    color: '#ffffff',
  },

  cancel: {
    marginLeft: 12,
    fontSize: 15,
    color: '#cbd5e1',
    fontWeight: '600',
  },

  helperText: {
    marginTop: 14,
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },

  noResults: {
    color: '#cbd5e1',
    textAlign: 'center',
    marginTop: 18,
    fontSize: 16,
  },

  card: {
    backgroundColor: '#1B2A4A',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 12,
  },

  playerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
