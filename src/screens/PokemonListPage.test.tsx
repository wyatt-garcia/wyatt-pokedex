import React from 'react';
import { act, render } from 'src/test-utils';
import { PokemonListPage } from './PokemonListPage';
import { useNavigate } from 'react-router-dom';
import { useGetPokemons } from 'src/hooks/useGetPokemons';

jest.mock('src/hooks/useGetPokemons');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

describe('PokemonListPage', () => {
  beforeEach(() => {
    (useGetPokemons as jest.Mock).mockReturnValue({
      data: [
        { id: '1', name: 'Bulbasaur' },
        { id: '2', name: 'Pikachu' },
        { id: '3', name: 'Charizard' },
      ],
      loading: false,
      error: null,
    });
  });

  test('it renders', () => {
    const { getByText } = render(<PokemonListPage />);
    getByText('Bulbasaur');
  });
  test('clicking on a pokemon calls navigate', async () => {
    const mockNavigate = jest.fn();
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);
    const { getByText, user } = render(<PokemonListPage />);

    await act(async () => {
      await user.click(getByText('Bulbasaur'));
    });

    expect(mockNavigate).toHaveBeenCalledWith('/pokemon/1');
  });
  test('typing in the search bar filters the results', async () => {
    const { getByPlaceholderText, getByText, queryByText, user } = render(<PokemonListPage />);

    // Initially all pokemon should be visible
    expect(getByText('Bulbasaur')).toBeInTheDocument();
    expect(getByText('Pikachu')).toBeInTheDocument();
    expect(getByText('Charizard')).toBeInTheDocument();

    // Type in the search bar
    const searchInput = getByPlaceholderText('Search Pokémon...');
    await act(async () => {
      await user.type(searchInput, 'Pika');
    });

    // Only Pikachu should be visible
    expect(queryByText('Bulbasaur')).not.toBeInTheDocument();
    expect(getByText('Pikachu')).toBeInTheDocument();
    expect(queryByText('Charizard')).not.toBeInTheDocument();

    // Clear and type another search
    await act(async () => {
      await user.clear(searchInput);
      await user.type(searchInput, 'Char');
    });

    // Only Charizard should be visible
    expect(queryByText('Bulbasaur')).not.toBeInTheDocument();
    expect(queryByText('Pikachu')).not.toBeInTheDocument();
    expect(getByText('Charizard')).toBeInTheDocument();
  });
});
