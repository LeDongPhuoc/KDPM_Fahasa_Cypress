describe('Login - Kiểm thử Đăng nhập', () => {
  let testData;

  before(() => {
    cy.fixture('testdata').then((data) => {
      testData = data.Login;
    });
  });

  beforeEach(() => {
    cy.visit('/Account/Login');
  });

  const fillLoginForm = (data) => {
    if (data.email !== undefined) {
      if (data.email === "") {
        cy.get('input[name="Gmail"]').should('be.visible').clear({force: true});
      } else {
        cy.clearAndType('input[name="Gmail"]', data.email);
      }
    }
    if (data.password !== undefined) {
      if (data.password === "") {
        cy.get('input[name="Password"]').should('be.visible').clear({force: true});
      } else {
        cy.clearAndType('input[name="Password"]', data.password);
      }
    }
    cy.get('.account-container button[type="submit"]').click({force: true});
  };

  it('TC_LOGIN_01 - Đăng nhập hợp lệ', function() {
    const data = testData.find(tc => tc.id === 'TC_LOGIN_01').data;
    fillLoginForm(data);
    cy.url().should('not.include', '/Account/Login');
  });

  it('TC_LOGIN_02 - Sai password', function() {
    const data = testData.find(tc => tc.id === 'TC_LOGIN_02').data;
    fillLoginForm(data);
    cy.get('.validation-summary-errors, .text-danger').invoke('text').should('match', /không đúng|sai/i);
  });

  it('TC_LOGIN_03 - Email không tồn tại', function() {
    const data = testData.find(tc => tc.id === 'TC_LOGIN_03').data;
    fillLoginForm(data);
    cy.get('.validation-summary-errors, .text-danger').invoke('text').should('match', /không tồn tại|không đúng/i);
  });

  it('TC_LOGIN_04 - Email sai format', function() {
    const data = testData.find(tc => tc.id === 'TC_LOGIN_04').data;
    fillLoginForm(data);
    cy.get('span[data-valmsg-for="Gmail"], input[name="Gmail"]:invalid').should('exist');
  });

  it('TC_LOGIN_05 - Bỏ trống dữ liệu', function() {
    const data = testData.find(tc => tc.id === 'TC_LOGIN_05').data;
    fillLoginForm(data);
    cy.get('span[data-valmsg-for="Gmail"], .text-danger').should('exist');
    cy.get('span[data-valmsg-for="Password"], .text-danger').should('exist');
  });

  it('TC_LOGIN_06 - SQL Injection trong email', function() {
    const data = testData.find(tc => tc.id === 'TC_LOGIN_06').data;
    fillLoginForm(data);
    cy.get('input[name="Gmail"]:invalid').should('exist');
  });

  it('TC_LOGIN_07 - Password bỏ trống (email hợp lệ)', function() {
    const data = testData.find(tc => tc.id === 'TC_LOGIN_07').data;
    fillLoginForm(data);
    cy.get('span[data-valmsg-for="Password"], .text-danger').invoke('text').should('contain', 'Vui lòng nhập Mật khẩu');
  });
});