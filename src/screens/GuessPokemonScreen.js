import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  Image, 
  ActivityIndicator, 
  TouchableOpacity, 
  Animated, 
  Easing, 
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { getRandomPokemon, getPokemonSpecies } from '../api/pokeApi';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const GuessPokemonScreen = () => {
  // [Todos os estados e funções permanecem exatamente os mesmos]
  const [pokemon, setPokemon] = useState(null);
  const [guess, setGuess] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [hint, setHint] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [shakeAnimation] = useState(new Animated.Value(0));
  const [fadeAnimation] = useState(new Animated.Value(0));
  const [scaleAnimation] = useState(new Animated.Value(0.5));
  const [hintHeight] = useState(new Animated.Value(0));
  const [revealAnimation] = useState(new Animated.Value(0));
  const [isRevealed, setIsRevealed] = useState(false);

  const fetchPokemon = async () => {
    setLoading(true);
    setPokemon(null);
    setGuess('');
    setShowHint(false);
    setMessage('');
    setAttempts(0);
    setIsRevealed(false);
    hintHeight.setValue(0);
    revealAnimation.setValue(0);
    
    const newPokemon = await getRandomPokemon();
    setPokemon(newPokemon);
    
    // Animação de entrada
    Animated.parallel([
      Animated.timing(fadeAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnimation, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      })
    ]).start();
    
    setLoading(false);
  };
  
  useEffect(() => {
    fetchPokemon();
  }, []);
  
  const startShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 0, duration: 100, useNativeDriver: true })
    ]).start();
  };
  
  const revealPokemon = () => {
    setIsRevealed(true);
    Animated.timing(revealAnimation, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };
  
  const nextPokemon = () => {
    // Animação de saída
    Animated.parallel([
      Animated.timing(fadeAnimation, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnimation, {
        toValue: 0.5,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start(() => {
      fetchPokemon();
    });
  };
  
  const handleGuess = () => {
    if (!guess.trim()) {
      startShake();
      return;
    }
    
    if (guess.toLowerCase() === pokemon.name.toLowerCase()) {
      setMessage('Correto! É ' + pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1));
      setScore(score + 1);
      revealPokemon();
      
      setTimeout(() => {
        setMessage('');
        nextPokemon();
      }, 2000);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setMessage(`Tente novamente! (${newAttempts}/3)`);
      startShake();
      
      if (newAttempts >= 2 && !showHint) {
        handleHint();
      }
      
      // Se errou 3 vezes, revela o Pokémon
      if (newAttempts >= 3) {
        setMessage(`Era o ${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}!`);
        revealPokemon();
        
        setTimeout(() => {
          setMessage('');
          nextPokemon();
        }, 2000);
      }
    }
  };
  
  const handleHint = async () => {
    if (showHint) {
      // Esconder dica com animação
      Animated.timing(hintHeight, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false
      }).start(() => setShowHint(false));
      return;
    }
    
    if (pokemon) {
      setShowHint(true);
      const species = await getPokemonSpecies(pokemon.species.url);
      const hints = [];
      
      // Dicas progressivas baseadas nas tentativas
      if (attempts >= 0) {
        hints.push(`💠 Tipo: ${pokemon.types.map(t => t.type.name).join(', ')}`);
      }
      if (attempts >= 1) {
        hints.push(`🎨 Cor: ${species.color.name}`);
        hints.push(`📏 Altura: ${pokemon.height / 10} m`);
      }
      if (attempts >= 2) {
        hints.push(`⚖️ Peso: ${pokemon.weight / 10} kg`);
        hints.push(`🌍 Habitat: ${species.habitat?.name || 'Desconhecido'}`);
        hints.push(`🔤 Primeira letra: ${pokemon.name.charAt(0).toUpperCase()}`);
      }
      
      setHint(hints.join('\n'));
      
      // Animação para expandir a área de dicas
      Animated.timing(hintHeight, {
        toValue: hints.length * 24 + 60, // Altura baseada no número de dicas
        duration: 400,
        useNativeDriver: false
      }).start();
    }
  };
  
  const skipPokemon = () => {
    nextPokemon();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.backgroundEffect} />
        <View style={styles.loadingContent}>
          <Icon name="pokeball" size={80} color="#ffcc00" />
          <ActivityIndicator size="large" color="#ffcc00" />
          <Text style={styles.loadingText}>Procurando Pokémon...</Text>
        </View>
      </View>
    );
  }

  const shakeStyle = {
    transform: [{ translateX: shakeAnimation }]
  };

  const fadeStyle = {
    opacity: fadeAnimation,
    transform: [{ scale: scaleAnimation }]
  };

  const revealStyle = {
    opacity: revealAnimation,
    transform: [{
      scale: revealAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.1]
      })
    }]
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 70}
    >
      <View style={styles.backgroundEffect} />
      
      {/* Header fixo com pontuação */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>QUEM É ESSE POKÉMON?</Text>
        </View>
        <View style={styles.scoreContainer}>
          <Icon name="trophy" size={20} color="#ffcc00" />
          <Text style={styles.score}>{score}</Text>
          <Text style={styles.scoreLabel}>PONTOS</Text>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Container do Pokémon com espaço adequado */}
        <View style={styles.pokemonSection}>
          <Animated.View style={[styles.pokemonContainer, fadeStyle]}>
            {pokemon && (
              <>
                <Image
                  source={{ uri: pokemon.sprites.front_default }}
                  style={[
                    styles.silhouette, 
                    isRevealed && { tintColor: null }
                  ]}
                />
                <Animated.View style={[styles.revealOverlay, revealStyle]}>
                  {isRevealed && (
                    <View style={styles.pokemonNameContainer}>
                      <Text style={styles.pokemonName}>
                        {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
                      </Text>
                    </View>
                  )}
                </Animated.View>
              </>
            )}
            <View style={styles.pokeballDecoration}>
              <Icon name="pokeball" size={24} color="#ffcc00" />
            </View>
          </Animated.View>

          {/* Espaço entre a imagem e o contador de tentativas */}
          <View style={styles.spacer} />

          
          {/* Contador de tentativas */}
          <View style={styles.attemptsContainer}>
            <Icon name="reload" size={16} color="#fff" />
            <Text style={styles.attemptsText}>Tentativas: {attempts}/3</Text>
          </View>
        </View>

        {/* Área de interação do usuário */}
        <View style={styles.interactionSection}>
          {/* Input de adivinhação */}
          <Animated.View style={[styles.inputContainer, shakeStyle, isRevealed && styles.disabledInput]}>
            <TextInput
              style={styles.input}
              placeholder="Digite o nome do Pokémon"
              placeholderTextColor="#aaa"
              value={guess}
              onChangeText={setGuess}
              autoCapitalize="none"
              onSubmitEditing={isRevealed ? null : handleGuess}
              autoCorrect={false}
              editable={!isRevealed}
            />
            <TouchableOpacity 
              style={[styles.submitButton, isRevealed && styles.disabledButton]} 
              onPress={handleGuess}
              disabled={isRevealed}
            >
              <Icon name="send" size={20} color="white" />
            </TouchableOpacity>
          </Animated.View>

          {/* Mensagem de feedback */}
          {message && (
            <View style={styles.messageContainer}>
              <Text style={[
                styles.message, 
                message.includes('Correto') ? styles.correctMessage : 
                message.includes('Era') ? styles.infoMessage : styles.wrongMessage
              ]}>
                {message}
              </Text>
            </View>
          )}

          {/* Área de dicas com altura animada */}
          <Animated.View style={[styles.hintWrapper, { height: hintHeight }]}>
            {showHint && (
              <View style={styles.hintContainer}>
                <View style={styles.hintHeader}>
                  <Icon name="lightbulb-on" size={20} color="#f39c12" />
                  <Text style={styles.hintTitle}>DICAS:</Text>
                </View>
                <Text style={styles.hintText}>{hint}</Text>
              </View>
            )}
          </Animated.View>
        </View>

        {/* Espaço adicional antes dos botões */}
        <View style={styles.buttonSpacer} />

        {/* Botões de ação na parte inferior */}
        <View style={styles.actionsSection}>
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[
                styles.actionButton, 
                styles.skipButton,
                isRevealed && styles.disabledButton
              ]} 
              onPress={skipPokemon}
              disabled={isRevealed}
            >
              <Icon name="skip-next" size={20} color="white" />
              <Text style={styles.buttonText}>PULAR</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.actionButton, 
                styles.hintButton,
                isRevealed && styles.disabledButton
              ]} 
              onPress={handleHint}
              disabled={isRevealed}
            >
              <Icon name="lightbulb-on-outline" size={20} color="white" />
              <Text style={styles.buttonText}>{showHint ? "OCULTAR" : "DICA"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Espaço extra no final para scroll */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </KeyboardAvoidingView>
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
  loadingContainer: {
    flex: 1,
    backgroundColor: '#2c3e50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 10,
  },
  // Header fixo
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 15,
    backgroundColor: 'rgba(44, 62, 80, 0.9)',
    borderBottomWidth: 2,
    borderBottomColor: '#ffcc00',
    zIndex: 10,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffcc00',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  scoreContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 10,
    borderRadius: 20,
    minWidth: 70,
    borderWidth: 2,
    borderColor: '#ffcc00',
  },
  score: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffcc00',
    marginTop: 2,
  },
  scoreLabel: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 10,
  },
  // Seção do Pokémon
  pokemonSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 15,
  },
  pokemonContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 100,
    borderWidth: 4,
    borderColor: '#ffcc00',
    position: 'relative',
    shadowColor: '#ffcc00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  silhouette: {
    width: 180,
    height: 180,
    tintColor: 'black',
  },
  revealOverlay: {
    position: 'absolute',
    bottom: -50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pokemonNameContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#ffcc00',
  },
  pokemonName: {
    color: '#ffcc00',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  pokeballDecoration: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 5,
    borderWidth: 2,
    borderColor: '#ffcc00',
  },
  // Espaçamento entre imagem e contador
  spacer: {
    height: 60,
  },
  attemptsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#ffcc00',
  },
  attemptsText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  // Seção de interação
  interactionSection: {
    width: '100%',
    marginBottom: 15,
  },
  inputContainer: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  disabledInput: {
    opacity: 0.5,
  },
  input: {
    flex: 1,
    height: 55,
    backgroundColor: '#fff',
    borderRadius: 27,
    paddingHorizontal: 20,
    fontSize: 16,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#ffcc00',
  },
  submitButton: {
    backgroundColor: '#27ae60',
    width: 55,
    height: 55,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  messageContainer: {
    marginBottom: 20,
    width: '100%',
  },
  message: {
    fontSize: 16,
    fontWeight: 'bold',
    padding: 15,
    borderRadius: 12,
    textAlign: 'center',
    borderWidth: 2,
  },
  correctMessage: {
    backgroundColor: 'rgba(46, 204, 113, 0.9)',
    color: 'white',
    borderColor: '#27ae60',
  },
  wrongMessage: {
    backgroundColor: 'rgba(231, 76, 60, 0.9)',
    color: 'white',
    borderColor: '#c0392b',
  },
  infoMessage: {
    backgroundColor: 'rgba(52, 152, 219, 0.9)',
    color: 'white',
    borderColor: '#2980b9',
  },
  hintWrapper: {
    overflow: 'hidden',
    marginBottom: 20,
  },
  hintContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 20,
    borderRadius: 15,
    width: '100%',
    borderWidth: 2,
    borderColor: '#f39c12',
  },
  hintHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    justifyContent: 'center',
  },
  hintTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginLeft: 8,
  },
  hintText: {
    fontSize: 15,
    color: '#34495e',
    lineHeight: 22,
    textAlign: 'center',
  },
  // Espaçamento antes dos botões
  buttonSpacer: {
    height: 10,
  },
  // Seção de ações
  actionsSection: {
    width: '100%',
    marginBottom: 30,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 27,
    minWidth: 130,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  hintButton: {
    backgroundColor: '#f39c12',
  },
  skipButton: {
    backgroundColor: '#e74c3c',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
    marginLeft: 8,
  },
  // Espaço extra no final
  bottomSpacer: {
    height: 20,
  },
});

export default GuessPokemonScreen;