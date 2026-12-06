import { render, screen } from '@testing-library/react';
import App from '../src/App';

jest.mock('../src/index.tsx', () => ({
  App1: () => <h1>BTrees Viewer / Inverter</h1>,
}));

test('renders the application entry component', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'BTrees Viewer / Inverter' })).toBeInTheDocument();
});
