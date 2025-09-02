import axios from 'axios';

const api = axios.create({
  baseURL: 'https://pokeapi.co/api/v2/',
});

export const getPokemonByNameOrId = async (query) => {
  try {
    const response = await api.get(`pokemon/${query.toLowerCase()}`);
    return response.data;
  } catch (error) {
    console.error("Erro ao buscar Pokémon:", error);
    return null;
  }
};

export const getRandomPokemon = async () => {
  try {
    const randomId = Math.floor(Math.random() * 898) + 1; // 898 é o número de Pokémon na primeira API
    const response = await api.get(`pokemon/${randomId}`);
    return response.data;
  } catch (error) {
    console.error("Erro ao buscar Pokémon aleatório:", error);
    return null;
  }
};

export const getPokemonSpecies = async (url) => {
  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error("Erro ao buscar espécie do Pokémon:", error);
    return null;
  }
};

export const getFromUrl = async (url) => {
  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error("Erro ao buscar dados da URL:", url, error);
    return null;
  }
};