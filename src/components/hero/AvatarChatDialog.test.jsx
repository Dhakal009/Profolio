import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import AvatarChatDialog from './AvatarChatDialog';
import {
  generateAvatarReply,
  getInitialGreeting,
  getRelatedSuggestions,
} from './avatarChatEngine';
import { findNavigationMatch } from './avatarSearchEngine';

describe('avatarChatEngine', () => {
  it('returns contextual greeting for avatar zones', () => {
    const nose = getInitialGreeting('nose');
    expect(nose.text.toLowerCase()).toContain('nose');

    const pocket = getInitialGreeting('pocket');
    expect(pocket.text.toLowerCase()).toContain('pocket');
  });

  it('responds with relevant funny answers for portfolio topics', () => {
    const joke = generateAvatarReply('Tell me a joke');
    expect(joke.text.length).toBeGreaterThan(20);
    expect(['happy', 'smug', 'cheeky', 'tired']).toContain(joke.mood);

    const stack = generateAvatarReply("What's your tech stack?");
    expect(stack.text).toMatch(/React|Docker|Node/i);
    expect(stack.action?.target).toBe('skills');

    const hire = generateAvatarReply('Are you available for hire?');
    expect(hire.text).toContain('bikashdhakal546@gmail.com');
  });

  it('handles specific projects, math, follow-ups, and related suggestions', () => {
    const ems = generateAvatarReply('Tell me about EMS');
    expect(ems.text).toMatch(/Employee Management System|EMS/i);
    expect(ems.action?.route).toBe('/demo/ems');

    const math = generateAvatarReply('what is 12 * 7?');
    expect(math.text).toContain('84');

    const joke1 = generateAvatarReply('Tell me a joke');
    const joke2 = generateAvatarReply('another one', joke1.text, { lastIntentId: joke1.intentId });
    expect(joke2.intentId).toBe('joke');
    expect(joke2.text).not.toBe(joke1.text);

    expect(getRelatedSuggestions('')).toEqual([]);
    expect(getRelatedSuggestions('joke')).toContain('Drop a dev joke');
  });

  it('detects direct page/section navigation queries without hijacking chat', () => {
    expect(findNavigationMatch('resume')?.route).toBe('/resume');
    expect(findNavigationMatch('resme')?.route).toBe('/resume');
    expect(findNavigationMatch('about')?.target).toBe('about');
    expect(findNavigationMatch('go to skills')?.target).toBe('skills');
    expect(findNavigationMatch('tech stack')?.route).toBe('/tech-stack');
    expect(findNavigationMatch('open ems')?.route).toBe('/demo/ems');

    expect(findNavigationMatch('Tell me a joke')).toBeNull();
    expect(findNavigationMatch("What's your tech stack?")).toBeNull();
    expect(findNavigationMatch('Hey Bikash!')).toBeNull();
  });
});

describe('AvatarChatDialog', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('does not render when closed', () => {
    render(
      <MemoryRouter>
        <AvatarChatDialog isOpen={false} onClose={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders greeting, accepts messages, and replies with funny response', () => {
    const onAvatarReply = vi.fn();
    render(
      <MemoryRouter>
        <AvatarChatDialog isOpen openZone="face" onClose={vi.fn()} onAvatarReply={onAvatarReply} />
      </MemoryRouter>
    );

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('Bikash')).toBeTruthy();

    const input = screen.getByLabelText("Message Bikash's avatar");
    fireEvent.change(input, { target: { value: 'Give me a funny dev joke' } });
    fireEvent.submit(input.closest('form'));

    expect(screen.getByText('Give me a funny dev joke')).toBeTruthy();
    expect(screen.getByLabelText('Avatar is typing')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.queryByLabelText('Avatar is typing')).toBeNull();
    expect(onAvatarReply).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape key press', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <AvatarChatDialog isOpen onClose={onClose} />
      </MemoryRouter>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('transitions smoothly to closing state before unmounting', () => {
    const { rerender } = render(
      <MemoryRouter>
        <AvatarChatDialog isOpen onClose={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByRole('dialog')).toBeTruthy();

    rerender(
      <MemoryRouter>
        <AvatarChatDialog isOpen={false} onClose={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByRole('dialog').getAttribute('data-state')).toBe('closing');

    act(() => {
      vi.advanceTimersByTime(220);
    });

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('adds a live reaction line when avatar is poked while chat is open', () => {
    const onAvatarReply = vi.fn();
    const { rerender } = render(
      <MemoryRouter>
        <AvatarChatDialog isOpen openZone="face" onClose={vi.fn()} onAvatarReply={onAvatarReply} />
      </MemoryRouter>
    );

    rerender(
      <MemoryRouter>
        <AvatarChatDialog
          isOpen
          openZone="face"
          pokeEvent={{ zone: 'nose', ts: 12345 }}
          onClose={vi.fn()}
          onAvatarReply={onAvatarReply}
        />
      </MemoryRouter>
    );

    expect(screen.getByText(/nose/i)).toBeTruthy();
    expect(onAvatarReply).toHaveBeenCalledTimes(1);
  });

  it('emits listening, thinking, and answering facial expression phases', () => {
    const onChatStateChange = vi.fn();
    render(
      <MemoryRouter>
        <AvatarChatDialog
          isOpen
          openZone="face"
          onClose={vi.fn()}
          onChatStateChange={onChatStateChange}
        />
      </MemoryRouter>
    );

    const input = screen.getByLabelText("Message Bikash's avatar");
    fireEvent.change(input, { target: { value: 'Hey Bikash!' } });
    expect(onChatStateChange).toHaveBeenCalledWith(
      expect.objectContaining({ phase: 'listening' })
    );

    fireEvent.submit(input.closest('form'));
    expect(onChatStateChange).toHaveBeenCalledWith({ phase: 'thinking' });

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onChatStateChange).toHaveBeenCalledWith(
      expect.objectContaining({ phase: 'answering' })
    );
  });

  it('shows merged instant portfolio search results while typing', () => {
    render(
      <MemoryRouter>
        <AvatarChatDialog isOpen openZone="default" onClose={vi.fn()} />
      </MemoryRouter>
    );

    const input = screen.getByLabelText("Message Bikash's avatar");
    fireEvent.change(input, { target: { value: 'resume' } });

    expect(screen.getByRole('listbox', { name: 'Quick search results' })).toBeTruthy();
    expect(screen.getByText('Resume / CV')).toBeTruthy();
  });

  it('does not render mood pill text in header and animates reset button on click', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <AvatarChatDialog isOpen openZone="hair" onClose={onClose} />
      </MemoryRouter>
    );

    expect(screen.queryByText(/smug mode/i)).toBeNull();
    expect(screen.queryByText(/grinning/i)).toBeNull();

    const resetBtn = screen.getByRole('button', { name: 'Reset conversation' });
    fireEvent.click(resetBtn);
    const resetSvg = resetBtn.querySelector('svg');
    expect(resetSvg?.classList.contains('avatar-chat-reset-svg--spin')).toBe(true);

    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(resetBtn.querySelector('svg')?.classList.contains('avatar-chat-reset-svg--spin')).toBe(false);

    const closeBtn = screen.getByRole('button', { name: 'Close chat dialog' });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('hides suggestions when input is empty and shows them only for related text', () => {
    render(
      <MemoryRouter>
        <AvatarChatDialog isOpen openZone="default" onClose={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.queryByText('Drop a dev joke')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Related suggestions' })).toBeNull();

    const input = screen.getByLabelText("Message Bikash's avatar");
    fireEvent.change(input, { target: { value: 'joke' } });
    expect(screen.getByText('Drop a dev joke')).toBeTruthy();

    fireEvent.change(input, { target: { value: 'zzzzunrelated' } });
    expect(screen.queryByText('Drop a dev joke')).toBeNull();
  });

  it('renders response feedback controls and allows trying another answer', () => {
    render(
      <MemoryRouter>
        <AvatarChatDialog isOpen openZone="default" onClose={vi.fn()} />
      </MemoryRouter>
    );

    const input = screen.getByLabelText("Message Bikash's avatar");
    fireEvent.change(input, { target: { value: 'Tell me a joke' } });
    fireEvent.submit(input.closest('form'));

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    const notHelpfulBtn = screen.getByRole('button', { name: 'Not helpful response' });
    fireEvent.click(notHelpfulBtn);
    const retryBtn = screen.getByRole('button', { name: 'Try another answer' });
    fireEvent.click(retryBtn);

    const helpfulBtn = screen.getByRole('button', { name: 'Helpful response' });
    fireEvent.click(helpfulBtn);
    expect(screen.getByText('Thanks!')).toBeTruthy();
  });

  it('automatically navigates when submitting a typed page or section name', () => {
    const onClose = vi.fn();
    function LocationProbe() {
      const loc = useLocation();
      return <div data-testid="current-path">{loc.pathname}</div>;
    }

    render(
      <MemoryRouter initialEntries={['/']}>
        <LocationProbe />
        <AvatarChatDialog isOpen openZone="default" onClose={onClose} />
      </MemoryRouter>
    );

    const input = screen.getByLabelText("Message Bikash's avatar");
    fireEvent.change(input, { target: { value: 'resume' } });
    fireEvent.submit(input.closest('form'));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('current-path').textContent).toBe('/resume');
  });
});
