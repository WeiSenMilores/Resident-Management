import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

// Mock the API to avoid real calls during tests
jest.mock('./services/api', () => ({
  getToken: () => null,
  getUser: () => null,
  authAPI: {
    login: jest.fn(),
  },
}));

test('renders login page by default', async () => {
  render(<App />);
  // Since the app redirects to /login, we should look for elements on the login page.
  // Assuming Login page has a "Login" button or header.
  // We use waitFor because of the redirect and potential state updates.
  await waitFor(() => {
    const loginElements = screen.getAllByText(/Login/i);
    expect(loginElements.length).toBeGreaterThan(0);
  });
});
