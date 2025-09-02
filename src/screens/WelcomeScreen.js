import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Image } from 'react-native';

const WelcomeScreen = ({ navigation }) => {
  const rotateValue = new Animated.Value(0);
  const scaleValue = new Animated.Value(0.8);
  const fadeValue = new Animated.Value(0);

  useEffect(() => {
    // Animação de rotação contínua para a Pokébola
    Animated.loop(
      Animated.timing(rotateValue, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Animação de entrada
    Animated.parallel([
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 1500,
        easing: Easing.elastic(1.2),
        useNativeDriver: true,
      }),
      Animated.timing(fadeValue, {
        toValue: 1,
        duration: 1000,
        easing: Easing.ease,
        useNativeDriver: true,
      })
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation, rotateValue, scaleValue, fadeValue]);

  const rotateInterpolation = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={styles.container}>
      {/* Efeito de fundo tecnológico */}
      <View style={styles.backgroundEffect}></View>
      
      <Animated.View style={[
        styles.pokeballContainer, 
        { 
          transform: [{ scale: scaleValue }, { rotate: rotateInterpolation }],
          opacity: fadeValue
        }
      ]}>
        <Image 
          source={{uri: 'https://www.freeiconspng.com/uploads/pokeball-png-1.png'}} 
          style={styles.pokeball}
        />
      </Animated.View>
      
      <Animated.View style={[styles.textContainer, { opacity: fadeValue }]}>
        <Text style={styles.title}>POKÉQUIZ</Text>
        <Text style={styles.subtitle}>Teste seu conhecimento Pokémon!</Text>
        
        {/* Barra de progresso tecnológica */}
        <View style={styles.progressBar}>
          <Animated.View 
            style={[
              styles.progressFill, 
              { 
                width: fadeValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%']
                }) 
              }
            ]} 
          />
        </View>
      </Animated.View>
      
      {/* Elementos decorativos */}
      <View style={styles.cornerTopLeft}></View>
      <View style={styles.cornerTopRight}></View>
      <View style={styles.cornerBottomLeft}></View>
      <View style={styles.cornerBottomRight}></View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2c3e50',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  backgroundEffect: {
    position: 'absolute',
    width: '200%',
    height: '200%',
    backgroundColor: '#1a2530',
    transform: [{ rotate: '45deg' }],
    opacity: 0.6,
  },
  pokeballContainer: {
    marginBottom: 40,
    shadowColor: '#ffcc00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  pokeball: {
    width: 120,
    height: 120,
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffcc00',
    textShadowColor: '#2a75bb',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 2,
    marginBottom: 10,
    letterSpacing: 3,
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 20,
    opacity: 0.8,
  },
  progressBar: {
    width: 250,
    height: 6,
    backgroundColor: '#34495e',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#ffcc00',
    borderRadius: 3,
  },
  cornerTopLeft: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#ffcc00',
  },
  cornerTopRight: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: '#ffcc00',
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
});

export default WelcomeScreen;