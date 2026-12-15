import { render, fireEvent, cleanup, act } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { LenisProvider } from '../../contexts/LenisContext';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderHeader(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <ThemeProvider>
        <LenisProvider>
          <Header />
        </LenisProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('Header Component', () => {
  it('does not render home button or title on home screen at top hero', () => {
    const { container } = renderHeader('/');

    const homeBtn = container.querySelector('.header-home-btn');
    expect(homeBtn).not.toBeInTheDocument();
  });

  it('renders home button and modern page title on other pages (e.g. /projects)', () => {
    const { container } = renderHeader('/projects');

    const homeBtn = container.querySelector('.header-home-btn');
    expect(homeBtn).toBeInTheDocument();
    expect(homeBtn).toHaveTextContent('Home');

    const pageTitle = container.querySelector('.header-page-title');
    expect(pageTitle).toBeInTheDocument();
    expect(pageTitle).toHaveTextContent('Projects');
  });

  it('does not render standalone search button and routes Ctrl+K / / shortcuts to avatar chatbot', () => {
    const { container } = renderHeader('/');

    expect(container.querySelector('.search-toggle-btn')).not.toBeInTheDocument();
    expect(container.querySelector('.search-backdrop')).not.toBeInTheDocument();

    const onToggle = vi.fn();
    const onOpen = vi.fn();
    window.addEventListener('avatar-chat:toggle', onToggle);
    window.addEventListener('avatar-chat:open', onOpen);

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(onToggle).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: '/' });
    expect(onOpen).toHaveBeenCalledTimes(1);

    window.removeEventListener('avatar-chat:toggle', onToggle);
    window.removeEventListener('avatar-chat:open', onOpen);
  });

  it('keeps the dock permanently visible while scrolling', () => {
    const { container } = renderHeader('/');
    const dock = container.querySelector('.dock');

    expect(dock).not.toHaveClass('is-hidden');

    act(() => {
      window.scrollY = 150;
      fireEvent.scroll(window);
      fireEvent.wheel(window);
    });
    expect(dock).not.toHaveClass('is-hidden');
  });

  it('handles home navigation click from /projects route', () => {
    const { container } = renderHeader('/projects');
    const homeBtn = container.querySelector('.header-home-btn');
    expect(homeBtn).toBeInTheDocument();
    fireEvent.click(homeBtn);
  });
});
