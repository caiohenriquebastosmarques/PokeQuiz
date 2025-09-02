import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet, Platform, StatusBar, Image } from 'react-native';
import WelcomeScreen from '../screens/WelcomeScreen';
import GuessPokemonScreen from '../screens/GuessPokemonScreen';
import SearchScreen from '../screens/SearchScreen';
import PokemonDetailsScreen from '../screens/PokemonDetailsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Componente personalizado para o cabeçalho
const CustomHeader = ({ title }) => {
  return (
    <View style={styles.headerContainer}>
      <View style={styles.headerBackground} />
      <View style={styles.headerContent}>
        <Image 
          source={require('../../assets/pokeball-icon.png')} 
          style={styles.headerIcon}
        />
        <Text style={styles.headerTitle}>{title}</Text>
      </View>
    </View>
  );
};

// Componente personalizado para a tab bar
const CustomTabBarBackground = () => {
  return <View style={styles.tabBarBackground} />;
};

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Adivinhe') {
            iconName = focused ? 'game-controller' : 'game-controller-outline';
          } else if (route.name === 'Pesquisar') {
            iconName = focused ? 'search' : 'search-outline';
          }

          return (
            <View style={[styles.tabIconContainer, focused && styles.tabIconContainerFocused]}>
              <Ionicons name={iconName} size={size - 2} color={color} />
            </View>
          );
        },
        tabBarActiveTintColor: '#ffcc00', // Amarelo Pokémon
        tabBarInactiveTintColor: '#bdc3c7',
        tabBarStyle: {
          backgroundColor: 'rgba(44, 62, 80, 0.95)',
          borderTopWidth: 0,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.3,
          shadowRadius: 6,
          height: Platform.OS === 'ios' ? 90 : 70,
          paddingBottom: Platform.OS === 'ios' ? 25 : 10,
          paddingTop: 10,
          position: 'absolute',
        },
        tabBarBackground: () => <CustomTabBarBackground />,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: 'bold',
          marginTop: -5,
        },
        header: ({ route }) => <CustomHeader title={route.name} />,
        headerShown: true,
      })}
    >
      <Tab.Screen 
        name="Adivinhe" 
        component={GuessPokemonScreen}
        options={{ 
          tabBarLabel: 'ADIVINHE',
        }}
      />
      <Tab.Screen 
        name="Pesquisar" 
        component={SearchScreen}
        options={{ 
          tabBarLabel: 'PESQUISAR',
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#2c3e50" />
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerStyle: {
            backgroundColor: 'transparent',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: '#2c3e50',
          },
        }}
      >
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Main"
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="PokemonDetails"
          component={PokemonDetailsScreen}
          options={{ 
            headerShown: true,
            header: () => (
              <View style={styles.detailsHeader}>
                <View style={styles.detailsHeaderBackground} />
                <Text style={styles.detailsHeaderTitle}>DETALHES DO POKÉMON</Text>
              </View>
            ),
            presentation: 'modal',
            contentStyle: {
              backgroundColor: '#2c3e50',
            },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: 'transparent',
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#2c3e50',
    opacity: 0.95,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    width: 30,
    height: 30,
    marginRight: 10,
    tintColor: '#ffcc00',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffcc00',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    letterSpacing: 1,
  },
  tabBarBackground: {
    flex: 1,
    backgroundColor: '#2c3e50',
  },
  tabIconContainer: {
    padding: 5,
    borderRadius: 20,
    marginBottom: 5,
  },
  tabIconContainerFocused: {
    backgroundColor: 'rgba(255, 204, 0, 0.2)',
    transform: [{ scale: 1.1 }],
  },
  detailsHeader: {
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  detailsHeaderBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#2c3e50',
    opacity: 0.95,
  },
  detailsHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffcc00',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    letterSpacing: 1,
  },
});

export default AppNavigator;