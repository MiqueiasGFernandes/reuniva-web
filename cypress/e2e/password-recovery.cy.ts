const passwordResetToken = "password-reset-token-valid-for-tests-000001";

describe("recuperação de senha", () => {
  it("não cria rolagem horizontal em desktop intermediário ou mobile", () => {
    for (const [width, height] of [[1280, 720], [390, 844]] as const) {
      cy.viewport(width, height);
      cy.visit("/recuperar-senha");
      cy.document().then((document) => {
        expect(document.documentElement.scrollWidth).to.be.at.most(document.documentElement.clientWidth);
      });
    }
  });

  it("valida o e-mail antes de solicitar o link", () => {
    cy.visit("/recuperar-senha");
    cy.get('input[name="email"]').type("pessoa@");
    cy.contains("button", "Enviar link").click();

    cy.contains("h2", "Revise o e-mail").should("be.visible");
    cy.contains("Digite um endereço de e-mail válido.").should("be.visible");
    cy.get('input[name="email"]').should("have.value", "pessoa@");
  });

  it("solicita o link e redefine a senha com token de uso único", () => {
    cy.visit("/recuperar-senha");
    cy.get('input[name="email"]').type("admin@reuniva.test");
    cy.contains("button", "Enviar link").click();

    cy.contains("h2", "Confira seu e-mail").should("have.focus");
    cy.contains("admin@reuniva.test").should("be.visible");
    cy.contains("expira em 1 hora").should("be.visible");

    cy.visit(`/redefinir-senha?token=${passwordResetToken}`);
    cy.get('input[name="newPassword"]').type("NovaSenhaSegura123");
    cy.get('input[name="passwordConfirmation"]').type("OutraSenhaSegura123");
    cy.contains("button", "Redefinir senha").click();

    cy.contains("h2", "As senhas não coincidem").should("be.visible");
    cy.contains("As senhas informadas são diferentes.").should("be.visible");

    cy.get('input[name="newPassword"]').type("NovaSenhaSegura123");
    cy.get('input[name="passwordConfirmation"]').type("NovaSenhaSegura123");
    cy.contains("button", "Redefinir senha").click();

    cy.contains("h2", "Senha atualizada").should("have.focus");
    cy.contains("Senha redefinida com segurança").should("be.visible");
    cy.contains("a", "Entrar na Reuniva").should("have.attr", "href", "/");
  });

  it("orienta a solicitar outro link quando o token é inválido", () => {
    cy.visit("/redefinir-senha?token=invalid-password-reset-token-for-tests-00001");
    cy.get('input[name="newPassword"]').type("NovaSenhaSegura123");
    cy.get('input[name="passwordConfirmation"]').type("NovaSenhaSegura123");
    cy.contains("button", "Redefinir senha").click();

    cy.get('[role="alert"]')
      .should("contain.text", "Este link de redefinição é inválido ou expirou")
      .and("contain.text", "Solicite um novo link");
  });

  it("bloqueia a redefinição quando o link não contém token válido", () => {
    cy.visit("/redefinir-senha?token=curto");

    cy.contains("h2", "Link inválido ou incompleto").should("be.visible");
    cy.contains("a", "Solicitar novo link").should("have.attr", "href", "/recuperar-senha");
    cy.get('input[name="newPassword"]').should("not.exist");
  });
});
