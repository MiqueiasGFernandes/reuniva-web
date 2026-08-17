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
      .and("contain.text", "Não foi possível entrar")
      .and("contain.text", "Usuário ou senha incorretos.")
      .and(($toast) => {
        expect($toast.outerWidth()).to.be.greaterThan(300);
        expect($toast.outerHeight()).to.be.greaterThan(64);
      });

    cy.get('[role="alert"]', { timeout: 4_000 }).should("not.exist");

    cy.get('input[name="email"]').type("usuario@reuniva.test");
    cy.get('input[name="password"]').type("senha-incorreta");
    cy.contains("button", "Entrar").click();

    cy.get('[role="alert"]')
      .should("be.visible")
      .and("contain.text", "Usuário ou senha incorretos.");
  });

  it("não envia o login sem a verificação de segurança", () => {
    cy.get('input[name="email"]').type("admin@reuniva.test");
    cy.get('input[name="password"]').type("SenhaSegura123");
    cy.get('input[name="captchaToken"]').invoke("remove");
    cy.contains("button", "Entrar").click();

    cy.get('[role="alert"]')
      .should("be.visible")
      .and("contain.text", "Conclua a verificação de segurança.");
  });
});
