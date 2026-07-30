describe("login", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("entra com credenciais válidas", () => {
    cy.get('input[name="email"]').type("admin@reuniva.test");
    cy.get('input[name="password"]').type("SenhaSegura123");
    cy.contains("button", "Entrar").click();

    cy.get('[role="status"]')
      .should("be.visible")
      .and("contain.text", "Login realizado com sucesso.");
  });

  it("exibe erro quando o usuário ou a senha estão incorretos", () => {
    cy.get('input[name="email"]').type("usuario@reuniva.test");
    cy.get('input[name="password"]').type("senha-incorreta");
    cy.contains("button", "Entrar").click();

    cy.get('[role="alert"]')
      .should("be.visible")
      .and("contain.text", "Usuário ou senha incorretos.");
  });
});
