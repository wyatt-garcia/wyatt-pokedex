import React, { useState, useMemo } from 'react';
import { tss } from '../tss';
import { useGetPokemons } from 'src/hooks/useGetPokemons';
import { useNavigate, useParams } from 'react-router-dom';
import { Input, Spin } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { PokemonDetailDialog } from './PokemonDetailDialog';
import { getTypeColor } from '../utils/pokemonTypeColors';

export const PokemonListPage = () => {
  const { classes } = useStyles();
  const { data, loading, error } = useGetPokemons();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    if (!data) return [];
    if (!searchTerm.trim()) return data;

    const lowerSearch = searchTerm.toLowerCase();
    return data.filter((pokemon) => pokemon.name.toLowerCase().includes(lowerSearch));
  }, [data, searchTerm]);

  const handlePokemonClick = (pokemonId: string) => {
    navigate(`/pokemon/${pokemonId}`);
  };

  const showDialog = !!id;

  if (error) {
    return (
      <div className={classes.root}>
        <div className={classes.errorMessage}>Error loading Pokémon. Please try again later.</div>
      </div>
    );
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className={classes.loadingContainer}>
          <Spin size="large" />
        </div>
      );
    }

    if (filteredData.length === 0) {
      return (
        <div className={classes.emptyMessage}>
          {searchTerm ? 'No Pokémon found matching your search.' : 'No Pokémon available.'}
        </div>
      );
    }

    return (
      <div className={classes.list}>
        {filteredData.map((pokemon) => (
          <div
            key={pokemon.id}
            className={classes.listItem}
            role="button"
            tabIndex={0}
            onClick={() => handlePokemonClick(pokemon.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handlePokemonClick(pokemon.id);
              }
            }}
            aria-label={`View details for ${pokemon.name}`}
          >
            <div className={classes.pokemonImageContainer}>
              {pokemon.sprite ? (
                <img src={pokemon.sprite} alt={pokemon.name} className={classes.pokemonImage} />
              ) : (
                <div className={classes.imagePlaceholder}>No Image</div>
              )}
            </div>
            <div className={classes.pokemonInfo}>
              <div className={classes.pokemonName}>{pokemon.name}</div>
              <div className={classes.pokemonNumber}>
                #{String(pokemon.number).padStart(3, '0')}
              </div>
              <div className={classes.pokemonTypes}>
                {pokemon.types && pokemon.types.length > 0 ? (
                  pokemon.types.map((type) => {
                    const typeColor = getTypeColor(type);
                    return (
                      <span
                        key={type}
                        className={classes.typeBadge}
                        style={{
                          backgroundColor: typeColor.bg,
                          borderColor: typeColor.border,
                          color: typeColor.text,
                        }}
                      >
                        {type}
                      </span>
                    );
                  })
                ) : (
                  <span className={classes.typeBadge}>Unknown</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <div className={classes.root}>
        <div className={classes.searchContainer}>
          <Input
            placeholder="Search Pokémon..."
            prefix={<SearchOutlined />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={classes.searchInput}
            size="large"
          />
        </div>

        {renderContent()}
      </div>
      {showDialog && <PokemonDetailDialog />}
    </>
  );
};

const useStyles = tss.create(({ theme }) => ({
  root: {
    color: theme.color.text.primary,
    padding: '24px',
  },
  searchContainer: {
    marginBottom: '24px',
    maxWidth: '400px',
  },
  searchInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    color: theme.color.text.primary,
    '& input': {
      color: theme.color.text.primary,
      backgroundColor: 'transparent',
      '&::placeholder': {
        color: 'rgba(255, 255, 255, 0.5)',
      },
      '&:focus': {
        color: theme.color.text.primary,
        backgroundColor: 'transparent',
      },
    },
    '&:hover': {
      borderColor: 'rgba(255, 255, 255, 0.4)',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      '& input': {
        backgroundColor: 'transparent',
      },
    },
    '&:focus, &.ant-input-affix-wrapper-focused': {
      borderColor: 'rgba(255, 255, 255, 0.4)',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      '& input': {
        color: theme.color.text.primary,
        backgroundColor: 'transparent',
      },
    },
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '400px',
  },
  emptyMessage: {
    textAlign: 'center',
    padding: '48px',
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '16px',
  },
  errorMessage: {
    textAlign: 'center',
    padding: '48px',
    color: '#ff4d4f',
    fontSize: '16px',
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  listItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderColor: 'rgba(255, 255, 255, 0.3)',
      transform: 'translateY(-4px)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    },
    '&:focus': {
      outline: '2px solid rgba(255, 255, 255, 0.5)',
      outlineOffset: '2px',
    },
  },
  pokemonImageContainer: {
    width: '120px',
    height: '120px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '12px',
  },
  pokemonImage: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '4px',
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: '12px',
  },
  pokemonInfo: {
    width: '100%',
    textAlign: 'center',
  },
  pokemonName: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '4px',
    textTransform: 'capitalize',
  },
  pokemonNumber: {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: '8px',
  },
  pokemonTypes: {
    display: 'flex',
    gap: '6px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  typeBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    border: '1px solid',
    textTransform: 'capitalize',
    fontWeight: '500',
  },
}));
