describe('Authentication Flow', () => {
  it('should login with valid credentials', () => {
    cy.visit('/');
    cy.get('a:contains("Accès plateforme")').click();
    cy.url().should('include', '/login');

    cy.get('input[type="email"]').type('admin@cmc.local');
    cy.get('input[type="password"]').type('password');
    cy.get('button[type="submit"]').click();

    cy.url().should('not.include', '/login');
    cy.contains('Dashboard').should('be.visible');
  });

  it('should show error on invalid credentials', () => {
    cy.visit('/login');
    cy.get('input[type="email"]').type('invalid@cmc.local');
    cy.get('input[type="password"]').type('wrongpass');
    cy.get('button[type="submit"]').click();

    cy.contains('Unauthenticated').should('be.visible');
  });

  it('should logout successfully', () => {
    cy.login('admin@cmc.local', 'password');
    cy.get('[data-testid="user-menu"]').click();
    cy.get('button:contains("Déconnexion")').click();
    cy.url().should('include', '/login');
  });

  it('should be accessible (WCAG 2.1 AA)', () => {
    cy.visit('/login');
    cy.checkA11y();
  });
});
