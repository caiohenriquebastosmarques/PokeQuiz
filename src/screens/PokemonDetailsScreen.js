import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Modal, TouchableOpacity, ActivityIndicator } from 'react-native';
import { getFromUrl } from '../api/pokeApi';

const PokemonDetailsScreen = ({ route, navigation }) => {
  const { pokemon } = route.params;
  const [loading, setLoading] = useState(true);
  const [speciesData, setSpeciesData] = useState(null);
  const [evolutionChain, setEvolutionChain] = useState(null);
  const [abilitiesData, setAbilitiesData] = useState([]);
  const [typesData, setTypesData] = useState([]);
  const [movesData, setMovesData] = useState([]);

  useEffect(() => {
    const fetchAdditionalData = async () => {
      try {
        const species = await getFromUrl(pokemon.species.url);
        setSpeciesData(species);

        if (species?.evolution_chain?.url) {
          const evolution = await getFromUrl(species.evolution_chain.url);
          setEvolutionChain(evolution);
        }

        const abilityPromises = pokemon.abilities.slice(0, 2).map(ab => getFromUrl(ab.ability.url));
        const typePromises = pokemon.types.slice(0, 1).map(t => getFromUrl(t.type.url));
        const movePromises = pokemon.moves.slice(0, 4).map(m => getFromUrl(m.move.url));
        
        const [abilities, types, moves] = await Promise.all([
          Promise.all(abilityPromises),
          Promise.all(typePromises),
          Promise.all(movePromises)
        ]);

        setAbilitiesData(abilities.filter(Boolean));
        setTypesData(types.filter(Boolean));
        setMovesData(moves.filter(Boolean));

      } catch (error) {
        console.error("Erro ao buscar dados adicionais:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAdditionalData();
  }, [pokemon]);

  const renderEvolutions = (chain) => {
    if (!chain) return null;
    const evolutions = [];
    let currentChain = chain;
    while (currentChain) {
      evolutions.push(currentChain.species.name);
      currentChain = currentChain.evolves_to[0];
    }
    return evolutions.join(' → ');
  };

  const getTypeColor = (typeName) => {
    const typeColors = {
      normal: '#A8A878',
      fire: '#F08030',
      water: '#6890F0',
      electric: '#F8D030',
      grass: '#78C850',
      ice: '#98D8D8',
      fighting: '#C03028',
      poison: '#A040A0',
      ground: '#E0C068',
      flying: '#A890F0',
      psychic: '#F85888',
      bug: '#A8B820',
      rock: '#B8A038',
      ghost: '#705898',
      dragon: '#7038F8',
      dark: '#705848',
      steel: '#B8B8D0',
      fairy: '#EE99AC'
    };
    return typeColors[typeName.toLowerCase()] || '#A8A878';
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ffcc00" />
        <Text style={{ marginTop: 10, color: '#fff' }}>Carregando dados...</Text>
      </View>
    );
  }

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={true}
      onRequestClose={() => navigation.goBack()}
    >
      <View style={styles.container}>
        <View style={styles.backgroundEffect} />
        
        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
          <Text style={styles.closeButtonText}>X</Text>
        </TouchableOpacity>
        
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.pokemonHeader}>
            <Image
              source={{ uri: pokemon.sprites.front_default }}
              style={styles.image}
            />
            <View style={styles.nameContainer}>
              <Text style={styles.name}>{pokemon.name.toUpperCase()}</Text>
              <Text style={styles.id}>#{String(pokemon.id).padStart(3, '0')}</Text>
            </View>
          </View>

          <View style={styles.contentContainer}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tipo(s)</Text>
              <View style={styles.typesContainer}>
                {typesData.map((type, index) => (
                  <View key={index} style={[styles.typeBadge, { backgroundColor: getTypeColor(type.name) }]}>
                    <Text style={styles.typeText}>{type.name.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
              {typesData[0]?.damage_relations?.double_damage_from.length > 0 && (
                <View style={styles.weaknessesContainer}>
                  <Text style={styles.weaknessesTitle}>Fraquezas:</Text>
                  <View style={styles.weaknessesList}>
                    {typesData[0].damage_relations.double_damage_from.map((d, i) => (
                      <View key={i} style={[styles.weaknessBadge, { backgroundColor: getTypeColor(d.name) }]}>
                        <Text style={styles.typeText}>{d.name.toUpperCase()}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Estatísticas</Text>
              <View style={styles.statsContainer}>
                {pokemon.stats.map((statInfo, index) => (
                  <View key={index} style={styles.statRow}>
                    <Text style={styles.statName}>{statInfo.stat.name.toUpperCase()}:</Text>
                    <Text style={styles.statValue}>{statInfo.base_stat}</Text>
                    <View style={styles.statBarContainer}>
                      <View style={[styles.statBar, { width: `${Math.min(100, statInfo.base_stat)}%` }]} />
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {abilitiesData.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Habilidades</Text>
                {abilitiesData.map((ability, index) => (
                  <View key={index} style={styles.abilityContainer}>
                    <Text style={styles.abilityName}>- {ability.name}</Text>
                    <Text style={styles.abilityDescription}>
                      {ability.flavor_text_entries.find(entry => entry.language.name === 'en')?.flavor_text}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {movesData.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Alguns Movimentos</Text>
                <View style={styles.movesContainer}>
                  {movesData.map((move, index) => (
                    <View key={index} style={styles.moveCard}>
                      <Text style={styles.moveName}>{move.name}</Text>
                      <View style={styles.moveDetails}>
                        <Text style={styles.moveDetail}>Poder: {move.power || 'N/A'}</Text>
                        <Text style={styles.moveDetail}>Precisão: {move.accuracy || 'N/A'}</Text>
                        <Text style={styles.moveDetail}>PP: {move.pp || 'N/A'}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {evolutionChain && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Cadeia Evolutiva</Text>
                <View style={styles.evolutionContainer}>
                  <Text style={styles.evolutionText}>{renderEvolutions(evolutionChain.chain)}</Text>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2c3e50',
  },
  container: {
    flex: 1,
    backgroundColor: '#2c3e50',
    paddingTop: 50,
  },
  backgroundEffect: {
    position: 'absolute',
    width: '200%',
    height: '200%',
    backgroundColor: '#1a2530',
    transform: [{ rotate: '45deg' }],
    opacity: 0.6,
  },
  closeButton: {
    position: 'absolute',
    top: 30,
    right: 30,
    zIndex: 1,
    backgroundColor: '#e74c3c',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5,
  },
  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  pokemonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 5,
  },
  image: {
    width: 120,
    height: 120,
    marginRight: 20,
  },
  nameContainer: {
    alignItems: 'center',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffcc00',
    textShadowColor: '#2a75bb',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
    marginBottom: 5,
    letterSpacing: 1,
  },
  id: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  contentContainer: {
    width: '100%',
  },
  section: {
    width: '100%',
    padding: 15,
    marginTop: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffcc00',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#ffcc00',
    paddingBottom: 5,
  },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  typeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  weaknessesContainer: {
    marginTop: 10,
  },
  weaknessesTitle: {
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  weaknessesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  weaknessBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  weaknessBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  statsContainer: {
    marginTop: 5,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statName: {
    width: '30%',
    color: '#ffcc00',
    fontWeight: 'bold',
    fontSize: 12,
  },
  statValue: {
    width: '15%',
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'right',
    marginRight: 10,
  },
  statBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#34495e',
    borderRadius: 4,
    overflow: 'hidden',
  },
  statBar: {
    height: '100%',
    backgroundColor: '#ffcc00',
    borderRadius: 4,
  },
  abilityContainer: {
    marginBottom: 10,
    padding: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 8,
  },
  abilityName: {
    color: '#ffcc00',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  abilityDescription: {
    color: '#fff',
    fontSize: 14,
    fontStyle: 'italic',
  },
  movesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  moveCard: {
    width: '48%',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  moveName: {
    color: '#ffcc00',
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center',
  },
  moveDetails: {
    alignItems: 'center',
  },
  moveDetail: {
    color: '#fff',
    fontSize: 12,
  },
  evolutionContainer: {
    padding: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 8,
  },
  evolutionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: 'bold',
  },
});

export default PokemonDetailsScreen;