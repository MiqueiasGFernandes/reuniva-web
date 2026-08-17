function fillOrganization() {
  cy.get('input[name="officialName"]').type("Igreja Batista Central de Jundiaí");
  cy.get('input[name="displayName"]').type("Igreja Batista Central");
  cy.get('input[name="slug"]').type(`igreja-central-${Date.now()}`);
  cy.contains("button", "Continuar").click();
}

function fillContact() {
  cy.get('input[name="institutionalEmail"]').type("contato@igreja.com.br");
  cy.get('input[name="institutionalPhone"]').type("5511999999999").should("have.value", "+55 (11) 99999-9999");
  cy.get('input[name="website"]').type("https://igreja.com.br");
  cy.contains("button", "Continuar").click();
}

function fillAddress() {
  cy.get('input[name="postalCode"]').type("13200000").should("have.value", "13200-000");
  cy.get('input[name="street"]').type("Rua das Igrejas");
  cy.get('input[name="number"]').type("100");
  cy.get('input[name="district"]').type("Centro");
  cy.get('input[name="city"]').type("Jundiaí");
  cy.get('input[name="state"]').type("SP");
  cy.get('input[name="country"]').type("BR");
  cy.contains("button", "Continuar").click();
}

function fillAdministrator(passwordConfirmation = "SenhaSegura123") {
  cy.get('input[name="administratorName"]').type("João da Silva");
  cy.get('input[name="administratorEmail"]').type(`joao-${Date.now()}@igreja.com.br`);
  cy.get('input[name="administratorPhone"]').type("5511999999999").should("have.value", "+55 (11) 99999-9999");
  cy.get('input[name="password"]').type("SenhaSegura123");
  cy.get('input[name="passwordConfirmation"]').type(passwordConfirmation);
  cy.get('input[name="termsAccepted"]').check();
}

describe("cadastro de organização", () => {
  beforeEach(() => cy.visit("/cadastro"));

  it("preenche todas as etapas com dados randômicos no ambiente de testes", () => {
    cy.contains("button", "Preencher com dados de teste").click();
    cy.get('input[name="officialName"]').invoke("val").should("match", /^Igreja Comunidade Teste /);
    cy.get('input[name="document"]').invoke("val").should("match", /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);

    cy.contains("button", "Continuar").click();
    cy.get('input[name="institutionalEmail"]').invoke("val").should("match", /^contato\+.+@example\.com$/);
    cy.contains("button", "Continuar").click();
    cy.get('input[name="postalCode"]').invoke("val").should("match", /^\d{5}-\d{3}$/);
    cy.contains("button", "Continuar").click();
    cy.get('input[name="administratorEmail"]').invoke("val").should("match", /^admin\+.+@example\.com$/);
    cy.get('input[name="termsAccepted"]').should("be.checked");
  });

  it("formata o CNPJ enquanto o usuário digita", () => {
    cy.get('input[name="document"]').type("11222333000181").should("have.value", "11.222.333/0001-81");
    cy.get('select[name="timezone"] option').should("have.length", 4);
    cy.get('select[name="timezone"]').select("America/Manaus").should("have.value", "America/Manaus");
  });

  it("exibe o erro de CNPJ inválido antes de avançar para o próximo passo", () => {
    cy.contains("button", "Preencher com dados de teste").click();
    cy.get('input[name="document"]').clear().type("12345678000190");
    cy.contains("button", "Continuar").click();

    cy.contains("Informe um CNPJ válido.").should("be.visible");
    cy.get('input[name="document"]')
      .should("have.value", "12.345.678/0001-90")
      .and("have.attr", "aria-invalid", "true")
      .and("have.focus");
    cy.get('fieldset[data-step="1"]').should("be.visible");
    cy.get('fieldset[data-step="2"]').should("not.be.visible");

    cy.get('input[name="document"]').clear().type("11222333000181");
    cy.contains("button", "Continuar").click();
    cy.get('fieldset[data-step="2"]').should("be.visible");
  });

  it("cadastra a organização e orienta a verificar o e-mail", () => {
    fillOrganization(); fillContact(); fillAddress(); fillAdministrator();
    cy.contains("button", "Criar organização").click();
    cy.get('[role="status"]')
      .should("contain.text", "Organização criada!")
      .and("contain.text", "E-mail de verificação enviado")
      .and("contain.text", "Status: aguardando confirmação")
      .and("contain.text", "O link é válido por 24 horas.");
    cy.contains("h1", "Organização criada!").should("have.focus");
    cy.contains("a", "Voltar ao login").should("have.attr", "href", "/");
  });

  it("mantém o administrador visível quando as senhas divergem", () => {
    fillOrganization(); fillContact(); fillAddress(); fillAdministrator("OutraSenha123");
    cy.contains("button", "Criar organização").click();
    cy.get('[role="alert"]').should("contain.text", "Revise os campos indicados");
    cy.contains("As senhas precisam ser iguais.").should("be.visible");
    cy.get('input[name="administratorName"]').should("have.value", "João da Silva");
  });
});
