import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

export interface Pokemon {
  id: string;
  name: string;
  number: number;
  types?: string[];
  sprite?: string;
}

export interface PokemonDetail extends Pokemon {
  weight?: number;
  height?: number;
  captureRate?: number;
  stats?: Array<{
    name: string;
    baseStat: number;
  }>;
}

// GraphQL Response Types
interface PokemonSpeciesName {
  name: string;
}

interface PokemonSpecies {
  pokemonspeciesnames: PokemonSpeciesName[];
  capture_rate?: number;
}

interface PokemonSprite {
  sprites: string;
}

interface TypeName {
  name: string;
}

interface PokemonTypeType {
  typenames: TypeName[];
}

interface PokemonType {
  type: PokemonTypeType;
}

interface Stat {
  name: string;
}

interface PokemonStat {
  base_stat: number;
  stat: Stat;
}

interface GraphQLPokemon {
  id: string | number;
  pokemonspecy: PokemonSpecies;
  pokemonsprites: PokemonSprite[];
  pokemontypes: PokemonType[];
  weight?: number;
  height?: number;
  pokemonstats?: PokemonStat[];
}

interface GetPokemonsResponse {
  pokemon: GraphQLPokemon[];
}

interface GetPokemonDetailsResponse {
  pokemon: GraphQLPokemon[];
}

export const GET_POKEMONS = gql`
  query GetPokemons($search: String) {
    pokemon(
      limit: 151
      order_by: { id: asc }
      where: {
        pokemonspecy: {
          pokemonspeciesnames: { language: { name: { _eq: "en" } }, name: { _regex: $search } }
        }
      }
    ) {
      id
      pokemonspecy {
        pokemonspeciesnames(where: { language: { name: { _eq: "en" } } }) {
          name
        }
      }
      pokemonsprites {
        sprites(path: "other.official-artwork.front_default")
      }
      pokemontypes {
        type {
          typenames(where: { language: { name: { _eq: "en" } } }) {
            name
          }
        }
      }
    }
  }
`;

export const GET_POKEMON_DETAILS = gql`
  query GetPokemonDetails($id: Int!) {
    pokemon(where: { id: { _eq: $id } }) {
      id
      pokemonspecy {
        pokemonspeciesnames(where: { language: { name: { _eq: "en" } } }) {
          name
        }
        capture_rate
      }
      pokemonsprites {
        sprites(path: "other.official-artwork.front_default")
      }
      pokemontypes {
        type {
          typenames(where: { language: { name: { _eq: "en" } } }) {
            name
          }
        }
      }
      weight
      height
      pokemonstats {
        base_stat
        stat {
          name
        }
      }
    }
  }
`;

export const useGetPokemonDetails = (
  id: string | undefined,
): {
  data: PokemonDetail | null;
  loading: boolean;
  error: useQuery.Result['error'];
} => {
  const { data, loading, error } = useQuery<GetPokemonDetailsResponse>(GET_POKEMON_DETAILS, {
    variables: { id: id ? parseInt(id, 10) : undefined },
    skip: !id,
  });

  const pokemon = data?.pokemon?.[0];

  return {
    data: pokemon
      ? {
          id: String(pokemon.id),
          name: pokemon.pokemonspecy.pokemonspeciesnames?.[0]?.name || '',
          number: typeof pokemon.id === 'string' ? parseInt(pokemon.id, 10) : pokemon.id,
          types:
            pokemon.pokemontypes?.map((pt) => pt.type?.typenames?.[0]?.name).filter(Boolean) || [],
          sprite: pokemon.pokemonsprites?.[0]?.sprites || undefined,
          weight: pokemon.weight,
          height: pokemon.height,
          captureRate: pokemon.pokemonspecy?.capture_rate,
          stats:
            pokemon.pokemonstats?.map((ps) => ({
              name: ps.stat?.name || '',
              baseStat: ps.base_stat || 0,
            })) || [],
        }
      : null,
    loading,
    error,
  };
};

export const useGetPokemons = (/* search?: string */): {
  data: Pokemon[];
  loading: boolean;
  error: useQuery.Result['error'];
} => {
  const { data, loading, error } = useQuery<GetPokemonsResponse>(GET_POKEMONS, {
    variables: {
      search: '', // `.*${search}.*`,
    },
  });

  return {
    data:
      data?.pokemon?.map(
        (p): Pokemon => ({
          id: String(p.id),
          name: p.pokemonspecy.pokemonspeciesnames?.[0]?.name || '',
          number: typeof p.id === 'string' ? parseInt(p.id, 10) : p.id,
          types: p.pokemontypes?.map((pt) => pt.type?.typenames?.[0]?.name).filter(Boolean) || [],
          sprite: p.pokemonsprites?.[0]?.sprites || undefined,
        }),
      ) ?? [],
    loading,
    error,
  };
};
