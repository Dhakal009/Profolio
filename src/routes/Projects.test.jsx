import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Projects from './Projects';

describe('Projects Route Component', () => {
  it('renders project list immediately without scroll-reveal hiding, with images and Live Demo / Source Code links', () => {
    const { container } = render(
      <BrowserRouter>
        <Projects />
      </BrowserRouter>
    );

    expect(screen.getByText('Selected Work')).toBeInTheDocument();
    expect(screen.getByText('Employee Management System')).toBeInTheDocument();
    expect(screen.getByText('Live Chat Application')).toBeInTheDocument();
    expect(screen.getByText('E-Commerce App')).toBeInTheDocument();
    expect(screen.getByText(/Let's build something together/i)).toBeInTheDocument();

    // Ensure no scroll-gated .reveal elements hide the initial render
    expect(container.querySelectorAll('.reveal')).toHaveLength(0);

    // Ensure project preview images render on each row
    expect(screen.getByAltText('Employee Management System preview')).toHaveAttribute(
      'src',
      '/projects/ems-preview.svg'
    );
    expect(screen.getByAltText('Live Chat Application preview')).toHaveAttribute(
      'src',
      '/projects/live-chat-preview.svg'
    );
    expect(screen.getByAltText('E-Commerce App preview')).toHaveAttribute(
      'src',
      '/projects/ecommerce-preview.svg'
    );

    const emsTitleLink = screen.getByRole('link', {
      name: /Employee Management System$/i,
    });
    expect(emsTitleLink).toHaveAttribute('href', '/demo/ems');
    expect(emsTitleLink).toHaveAttribute('target', '_blank');
    expect(emsTitleLink).toHaveAttribute('rel', 'noopener noreferrer');

    const emsDemoLink = screen.getByRole('link', {
      name: /Launch Employee Management System live demo/i,
    });
    expect(emsDemoLink).toHaveAttribute('href', '/demo/ems');

    const emsSourceLink = screen.getByRole('link', {
      name: /View Employee Management System source code on GitHub/i,
    });
    expect(emsSourceLink).toHaveAttribute(
      'href',
      'https://github.com/Dhakal009/Profolio/tree/master/Projects/EMS'
    );
  });

  it('renders centered hero content container', () => {
    const { container } = render(
      <BrowserRouter>
        <Projects />
      </BrowserRouter>
    );

    const heroContent = container.querySelector('.page-hero-content');
    expect(heroContent).toBeInTheDocument();
    expect(heroContent).toHaveClass('page-hero-content');
  });

  it('reveals the full project card and enables background blur only when hovering the title text, and clears on leave or Escape', () => {
    const { container } = render(
      <BrowserRouter>
        <Projects />
      </BrowserRouter>
    );

    const page = container.querySelector('.projects-page');
    const backdrop = container.querySelector('.projects-backdrop');
    const stage = container.querySelector('.projects-stage');
    const list = container.querySelector('.projects-list');
    const rows = container.querySelectorAll('.project-row');
    const triggers = container.querySelectorAll('.project-row-trigger');

    expect(rows).toHaveLength(3);
    expect(triggers).toHaveLength(3);
    expect(page).not.toHaveClass('has-active-project');
    expect(backdrop).not.toHaveClass('is-visible');

    // Hovering empty row space does NOT reveal the card
    fireEvent.mouseEnter(rows[0]);
    expect(page).not.toHaveClass('has-active-project');
    expect(backdrop).not.toHaveClass('is-visible');

    // Hover first project title text
    fireEvent.mouseEnter(triggers[0]);
    expect(page).toHaveClass('has-active-project');
    expect(backdrop).toHaveClass('is-visible');
    expect(list).toHaveClass('has-active');
    expect(rows[0]).toHaveClass('is-active');
    expect(rows[0]).toHaveAttribute('data-active', 'true');
    expect(rows[1]).not.toHaveClass('is-active');

    // Move hover to second project title text
    fireEvent.mouseEnter(triggers[1]);
    expect(rows[0]).not.toHaveClass('is-active');
    expect(rows[1]).toHaveClass('is-active');
    expect(backdrop).toHaveClass('is-visible');

    // Escape closes active card and clears blur
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(page).not.toHaveClass('has-active-project');
    expect(backdrop).not.toHaveClass('is-visible');
    expect(rows[1]).not.toHaveClass('is-active');

    // Hover text and leave the stage clears blur and hides preview card
    fireEvent.mouseEnter(triggers[2]);
    expect(rows[2]).toHaveClass('is-active');
    fireEvent.mouseLeave(stage);
    expect(page).not.toHaveClass('has-active-project');
    expect(backdrop).not.toHaveClass('is-visible');
    expect(rows[2]).not.toHaveClass('is-active');
  });
});
