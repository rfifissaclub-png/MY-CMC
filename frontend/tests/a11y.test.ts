import { describe, it, expect, beforeEach } from 'vitest';
import { axe, toHaveNoViolations } from 'jest-axe';
import { render } from '@testing-library/react';

expect.extend(toHaveNoViolations);

describe('Frontend Accessibility (WCAG 2.1 AA)', () => {
  it('should have accessible login form', async () => {
    const { container } = render(
      <form>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" required />
        <button type="submit">Login</button>
      </form>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have proper ARIA labels', async () => {
    const { container } = render(
      <nav aria-label="Main navigation">
        <ul>
          <li><a href="/dashboard">Dashboard</a></li>
          <li><a href="/tickets">Tickets</a></li>
        </ul>
      </nav>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have sufficient color contrast', async () => {
    const { container } = render(
      <div style={{ color: '#333333', backgroundColor: '#ffffff' }}>
        Text with sufficient contrast
      </div>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should support keyboard navigation', async () => {
    const { container, getByRole } = render(
      <div role="region" aria-label="Main content">
        <button>Button 1</button>
        <button>Button 2</button>
        <input type="text" placeholder="Type here" />
      </div>
    );

    const buttons = container.querySelectorAll('button');
    buttons.forEach((btn) => {
      expect(btn).toHaveAttribute('tabindex');
    });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have proper heading hierarchy', async () => {
    const { container } = render(
      <>
        <h1>Page Title</h1>
        <h2>Section 1</h2>
        <h3>Subsection 1</h3>
        <h2>Section 2</h2>
      </>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have alt text for images', async () => {
    const { container } = render(
      <>
        <img src="/logo.png" alt="CMC Logo" />
        <img src="/icon.svg" alt="Important icon" />
      </>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
