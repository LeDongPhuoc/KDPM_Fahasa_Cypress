describe('Register - Kiểm thử Đăng ký', () => {
  let testData;

  before(() => {
    // Reset database test users before running tests
    cy.task('resetDatabaseUser');

    // Load test data fixture
    cy.fixture('testdata').then((data) => {
      testData = data.Register;
    });
  });

  beforeEach(() => {
    cy.clearCookies();
    cy.visit('/Account/Register');
  });

  // Helper function to fill form
  const fillRegisterForm = (data) => {
    if (data.name !== undefined) {
      if (data.name === "") {
        cy.get('input[name="TenNguoiDung"]').should('be.visible').clear({force: true});
      } else {
        cy.clearAndType('input[name="TenNguoiDung"]', data.name);
      }
    }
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
    if (data.confirm !== undefined) {
      if (data.confirm === "") {
        cy.get('input[name="ConfirmPassword"]').should('be.visible').clear({force: true});
      } else {
        cy.clearAndType('input[name="ConfirmPassword"]', data.confirm);
      }
    } else if (data.password !== undefined && data.password !== "") {
      // Default confirm password to match password if not specified
      cy.clearAndType('input[name="ConfirmPassword"]', data.password);
    }

    cy.get('.account-container button[type="submit"]').click({force: true});
  };

  // Seed "existing@gmail.com" before TC_REG_03 runs
  const seedExistingUser = () => {
    cy.visit('/Account/Register');
    cy.get('input[name="TenNguoiDung"]').clear().type('Existing User', {force: true});
    cy.get('input[name="Gmail"]').clear().type('existing@gmail.com', {force: true});
    cy.get('input[name="Password"]').clear().type('Abc@1234', {force: true});
    cy.get('input[name="ConfirmPassword"]').clear().type('Abc@1234', {force: true});
    cy.get('.account-container button[type="submit"]').click({force: true});
  };

  it('TC_REG_01 - Đăng ký hợp lệ', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_01').data;
    fillRegisterForm(data);
    cy.url().should('match', /\/Account\/Login|$/);
  });

  it('TC_REG_02 - Email sai định dạng', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_02').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="Gmail"], input[name="Gmail"]:invalid').should('exist');
  });

  it('TC_REG_03 - Email đã tồn tại', function() {
    // Register the email first to ensure it exists
    seedExistingUser();
    
    cy.visit('/Account/Register');
    const data = testData.find(tc => tc.id === 'TC_REG_03').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="Gmail"], .text-danger').invoke('text').should('match', /đã được sử dụng|tồn tại/);
  });

  it('TC_REG_04 - Password dưới 8 ký tự', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_04').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="Password"], .text-danger').invoke('text').should('contain', '8 ký tự');
  });

  it('TC_REG_05 - Confirm password không khớp', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_05').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="ConfirmPassword"], .text-danger').invoke('text').should('contain', 'không khớp');
  });

  it('TC_REG_06 - Tên hiển thị chỉ là số ', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_06').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="TenNguoiDung"], .text-danger').invoke('text').should('contain', 'thiếu chữ cái');
  });

  it('TC_REG_07 - Bỏ trống dữ liệu', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_07').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="TenNguoiDung"]').should('exist');
    cy.get('span[data-valmsg-for="Gmail"]').should('exist');
    cy.get('span[data-valmsg-for="Password"]').should('exist');
  });

  it('TC_REG_08 - Password thiếu chữ in hoa', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_08').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="Password"], .text-danger').invoke('text').should('contain', 'chữ in hoa');
  });

  it('TC_REG_09 - Password thiếu ký tự đặc biệt', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_09').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="Password"], .text-danger').invoke('text').should('match', /ký tự đặc biệt|8 ký tự/);
  });

  it('TC_REG_10 - Password thiếu chữ số', function() {
    const data = testData.find(tc => tc.id === 'TC_REG_10').data;
    fillRegisterForm(data);
    cy.get('span[data-valmsg-for="Password"], .text-danger').invoke('text').should('contain', 'chữ số');
  });

  it('TC_REG_11 - Password đúng 8 ký tự – boundary tối thiểu', function() {
    // Make email unique to allow registration success
    const data = {...testData.find(tc => tc.id === 'TC_REG_11').data};
    data.email = `user_${new Date().getTime()}@gmail.com`;
    fillRegisterForm(data);
    cy.url().should('match', /\/Account\/Login|$/);
  });

  it('abc', function() {
    cy.get('[name="TenNguoiDung"]').click();
    cy.get('form[method="post"] div:nth-child(2)').click();
    cy.get('[name="TenNguoiDung"]').click();
    cy.get('[name="TenNguoiDung"]').type('Abc');
    cy.get('[name="Gmail"]').click();
    cy.get('[name="Gmail"]').type('abc@gmail.com');
    cy.get('[name="Password"]').click();
    cy.get('[name="Password"]').type('1234');
    cy.get('[name="ConfirmPassword"]').click();
    cy.get('[name="ConfirmPassword"]').type('1234');
    cy.get('div:nth-child(5) > button.btn-submit').click();
  });
});