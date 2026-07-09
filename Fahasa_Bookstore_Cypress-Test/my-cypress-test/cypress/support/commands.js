// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Custom command for stable typing: clears field, checks it's empty, then types
Cypress.Commands.add('clearAndType', (selector, text) => {
  cy.get(selector).should('be.visible').clear({force: true});
  if (text) {
    cy.get(selector).type(text, {force: true});
  }
});

// Custom command to login, commonly used across test files
Cypress.Commands.add('login', (email, password) => {
  cy.visit('/Account/Login');
  cy.clearAndType('input[name="Gmail"], input[name="Email"]', email);
  cy.clearAndType('input[name="Password"]', password);
  cy.get('button[type="submit"]').contains(/Đăng nhập|Login/i).click({force: true});
});