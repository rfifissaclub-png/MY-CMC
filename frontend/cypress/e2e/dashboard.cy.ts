describe('Dashboard', () => {
  beforeEach(() => {
    cy.login('admin@cmc.local', 'password');
    cy.visit('/dashboard');
  });

  it('should load dashboard with metrics', () => {
    cy.contains('Dashboard').should('be.visible');
    cy.get('[data-testid="metric-users"]').should('exist');
    cy.get('[data-testid="metric-tickets"]').should('exist');
    cy.get('[data-testid="metric-announcements"]').should('exist');
  });

  it('should display charts correctly', () => {
    cy.get('[data-testid="chart-tickets"]').should('be.visible');
    cy.get('[data-testid="chart-users"]').should('be.visible');
  });

  it('should be accessible', () => {
    cy.checkA11y();
  });

  it('should handle real-time updates gracefully', () => {
    // Simulate WebSocket message
    cy.window().then((win) => {
      const event = new CustomEvent('dashboard-update', {
        detail: { tickets: 42, users: 16 },
      });
      win.dispatchEvent(event);
    });

    cy.get('[data-testid="metric-tickets"]').contains('42');
  });
});

describe('Reports', () => {
  beforeEach(() => {
    cy.login('direction@cmc.local', 'password');
    cy.visit('/reports');
  });

  it('should generate report export', () => {
    cy.get('button:contains("Exporter")').click();
    cy.get('select[name="format"]').select('pdf');
    cy.get('button[type="submit"]').click();

    cy.readFile('cypress/downloads/report.pdf', 'binary', {
      timeout: 10000,
    }).should('exist');
  });

  it('should filter by date range', () => {
    cy.get('input[type="date"]').first().type('2026-01-01');
    cy.get('input[type="date"]').last().type('2026-03-31');
    cy.get('button:contains("Filtrer")').click();

    cy.contains('Résultats').should('be.visible');
  });
});
