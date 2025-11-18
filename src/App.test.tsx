import React from 'react';
import { waitFor } from '@testing-library/react';
import { render } from './test-utils';
import App from './App';

jest.mock('../README.md', () => ({
  text: jest.fn().mockResolvedValue('hello world'),
}));

test('renders home page', async () => {
  const { getByTestId } = render(<App />);
  await waitFor(() => {
    expect(getByTestId('MockReactMarkdown')).toBeInTheDocument();
  });
});
