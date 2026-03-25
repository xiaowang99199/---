import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from './test/test-utils';
import App from './App';

describe('App Component', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(<App />);
    expect(document.querySelector('.min-h-screen')).toBeInTheDocument();
  });
});
