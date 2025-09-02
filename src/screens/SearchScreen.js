import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, Image, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { getPokemonByNameOrId } from '../api/pokeApi';

const SearchScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');
  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchText) {
      Alert.alert('Atenção', 'Por favor, digite o nome ou ID de um Pokémon.');
      return;
    }
    
    setLoading(true);
    const fetchedPokemon = await getPokemonByNameOrId(searchText.toLowerCase().trim());
    
    if (fetchedPokemon) {
      setPokemon(fetchedPokemon);
    } else {
      Alert.alert('Erro', 'Pokémon não encontrado. Verifique o nome ou ID.');
      setPokemon(null);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.backgroundEffect} />
      
      {/* Cantos decorativos */}
      <View style={styles.cornerTopLeft} />
      <View style={styles.cornerTopRight} />
      <View style={styles.cornerBottomLeft} />
      <View style={styles.cornerBottomRight} />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>PESQUISAR POKÉMON</Text>
        
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.input}
            placeholder="Digite o nome ou ID do Pokémon"
            placeholderTextColor="#aaa"
            value={searchText}
            onChangeText={setSearchText}
            autoCapitalize="none"
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>BUSCAR</Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ffcc00" />
            <Text style={styles.loadingText}>Procurando Pokémon...</Text>
          </View>
        )}

        {pokemon && (
          <TouchableOpacity 
            style={styles.pokemonCard} 
            onPress={() => navigation.navigate('PokemonDetails', { pokemon })}
            activeOpacity={0.7}
          >
            <View style={styles.pokemonImageContainer}>
              <Image 
                source={{ uri: pokemon.sprites.front_default }} 
                style={styles.pokemonImage} 
              />
            </View>
            <View style={styles.pokemonInfo}>
              <Text style={styles.pokemonName}>{pokemon.name.toUpperCase()}</Text>
              <Text style={styles.pokemonId}>#{String(pokemon.id).padStart(3, '0')}</Text>
              
              <View style={styles.typesContainer}>
                {pokemon.types.map((type, index) => (
                  <View key={index} style={styles.typeBadge}>
                    <Text style={styles.typeText}>{type.type.name.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.statsPreview}>
                <Text style={styles.statsText}>HP: {pokemon.stats[0].base_stat}</Text>
                <Text style={styles.statsText}>ATK: {pokemon.stats[1].base_stat}</Text>
                <Text style={styles.statsText}>DEF: {pokemon.stats[2].base_stat}</Text>
              </View>
            </View>
            
            <View style={styles.viewDetails}>
              <Text style={styles.viewDetailsText}>VER DETALHES →</Text>
            </View>
          </TouchableOpacity>
        )}

        {!pokemon && !loading && (
          <View style={styles.instructions}>
            <Text style={styles.instructionsTitle}>COMO PESQUISAR</Text>
            <Text style={styles.instructionsText}>
              • Digite o nome em inglês (ex: pikachu, charizard)
            </Text>
            <Text style={styles.instructionsText}>
              • Ou digite o número da Pokédex (ex: 25, 150)
            </Text>
            <Text style={styles.instructionsText}>
              • Pressione BUSCAR ou ENTER para pesquisar
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2c3e50',
  },
  backgroundEffect: {
    position: 'absolute',
    width: '200%',
    height: '200%',
    backgroundColor: '#1a2530',
    transform: [{ rotate: '45deg' }],
    opacity: 0.6,
  },
  cornerBottomLeft: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#ffcc00',
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: '#ffcc00',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffcc00',
    textShadowColor: '#2a75bb',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
    marginBottom: 30,
    letterSpacing: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 5,
  },
  input: {
    flex: 1,
    height: 50,
    borderColor: '#ffcc00',
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginRight: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: '#2c3e50',
    fontSize: 16,
    fontWeight: 'bold',
  },
  searchButton: {
    backgroundColor: '#ffcc00',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  searchButtonText: {
    color: '#2c3e50',
    fontWeight: 'bold',
    fontSize: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
    fontSize: 16,
  },
  pokemonCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#ffcc00',
  },
  pokemonImageContainer: {
    marginRight: 15,
  },
  pokemonImage: {
    width: 100,
    height: 100,
  },
  pokemonInfo: {
    flex: 1,
  },
  pokemonName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffcc00',
    marginBottom: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  pokemonId: {
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  typesContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  typeBadge: {
    backgroundColor: '#ffcc00',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  typeText: {
    color: '#2c3e50',
    fontWeight: 'bold',
    fontSize: 12,
  },
  statsPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statsText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  viewDetails: {
    marginLeft: 10,
  },
  viewDetailsText: {
    color: '#ffcc00',
    fontWeight: 'bold',
    fontSize: 12,
  },
  instructions: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginTop: 40,
  },
  instructionsTitle: {
    color: '#ffcc00',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 15,
    textAlign: 'center',
  },
  instructionsText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 8,
  },
});

export default SearchScreen;