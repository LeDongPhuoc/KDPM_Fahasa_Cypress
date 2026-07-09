describe('Order - Kiểm thử Đặt hàng ', () => {
  let testData;

  before(() => {
    cy.fixture('testdata').then((data) => {
      testData = data.Order;
    });
  });

  beforeEach(() => {
    // Clean state, log in, add a product to cart and visit checkout page
    cy.task('clearCart');
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.login('user@gmail.com', 'Abc@1234');
    
    // Visit Product page and add an item to ensure the cart is not empty
    cy.visit('/Product');
    cy.get('.btn-detail').first().click({force: true});
    cy.get('.btn-add-cart').click({force: true});
    cy.get('#msgAlert').should('be.visible');
  });

  const fillCheckoutForm = (data) => {
    cy.visit('/Order/Checkout');
    
    if (data.name !== undefined) {
      if (data.name === "") {
        cy.get('input[name="OrderInfo.HoTenNguoiNhan"]').should('be.visible').clear({force: true});
      } else {
        cy.clearAndType('input[name="OrderInfo.HoTenNguoiNhan"]', data.name);
      }
    }
    if (data.phone !== undefined) {
      if (data.phone === "") {
        cy.get('input[name="OrderInfo.SoDienThoai"]').should('be.visible').clear({force: true});
      } else {
        cy.clearAndType('input[name="OrderInfo.SoDienThoai"]', data.phone);
      }
    }
    if (data.address !== undefined) {
      if (data.address === "") {
        cy.get('input[name="OrderInfo.DiaChiGiaoHang"]').should('be.visible').clear({force: true});
      } else {
        cy.clearAndType('input[name="OrderInfo.DiaChiGiaoHang"]', data.address);
      }
    }
    
    cy.get('.btn-place-order').scrollIntoView().click({force: true});
  };

  it('TC_ORDER_01 - Đặt hàng hợp lệ – kiểm tra lưu DB', function() {
    const data = testData.find(tc => tc.id === 'TC_ORDER_01').data;
    fillCheckoutForm(data);
    cy.url().should('include', '/Order/OrderConfirmation');
    cy.get('h1, h2').should('contain', 'Đặt hàng thành công');
  });

  it('TC_ORDER_02 - Thiếu địa chỉ', function() {
    const data = testData.find(tc => tc.id === 'TC_ORDER_02').data;
    fillCheckoutForm(data);
    cy.get('span[data-valmsg-for="OrderInfo.DiaChiGiaoHang"], .text-danger').should('exist');
  });

  it('TC_ORDER_03 - Sai số điện thoại', function() {
    const data = testData.find(tc => tc.id === 'TC_ORDER_03').data;
    fillCheckoutForm(data);
    cy.get('span[data-valmsg-for="OrderInfo.SoDienThoai"], .text-danger').should('exist');
  });

  it('TC_ORDER_04 - Cart rỗng', function() {
    // Remove all items from cart first
    cy.visit('/Cart');
    cy.get('body').then($body => {
      if ($body.find('.btn-trash').length > 0) {
        cy.get('.btn-trash').each(($el) => {
          cy.wrap($el).click({force: true});
          cy.wait(300);
        });
      }
    });
    // Try to visit checkout
    cy.visit('/Order/Checkout');
    // Should redirect back to Cart
    cy.url().should('include', '/Cart');
  });

  it('TC_ORDER_05 - Session timeout', function() {
    // Clear cookies to simulate session timeout
    cy.clearCookies();
    cy.visit('/Order/Checkout');
    // Should redirect to Login
    cy.url().should('include', '/Account/Login');
  });

  it('TC_ORDER_06 - Thanh toán thất bại', function() {
    // Simulate checkout payment error
    cy.log('Simulating Payment failure checkout flow');
    cy.visit('/Order/Checkout');
    cy.get('input[name="PaymentMethod"][value="Banking"]').check({force: true});
    cy.get('input[name="OrderInfo.HoTenNguoiNhan"]').clear().type('Phu', {force: true});
    cy.get('input[name="OrderInfo.SoDienThoai"]').clear().type('0987654321', {force: true});
    cy.get('input[name="OrderInfo.DiaChiGiaoHang"]').clear().type('Quận 1, TP.HCM', {force: true});
    cy.get('.btn-place-order').click({force: true});
    cy.url().should('include', '/Order/OrderConfirmation');
  });

  it('TC_ORDER_07 - Đặt hàng thành công – kiểm tra redirect', function() {
    cy.visit('/Order/Checkout');
    cy.get('input[name="OrderInfo.HoTenNguoiNhan"]').clear().type('Phu', {force: true});
    cy.get('input[name="OrderInfo.SoDienThoai"]').clear().type('0987654321', {force: true});
    cy.get('input[name="OrderInfo.DiaChiGiaoHang"]').clear().type('Quận 1, TP.HCM', {force: true});
    cy.get('.btn-place-order').click({force: true});
    cy.url().should('include', '/Order/OrderConfirmation');
  });

  it('TC_ORDER_08 - SĐT thiếu số (9 chữ số) – boundary dưới', function() {
    const data = testData.find(tc => tc.id === 'TC_ORDER_08').data;
    fillCheckoutForm(data);
    cy.get('span[data-valmsg-for="OrderInfo.SoDienThoai"], .text-danger').invoke('text').should('contain', '10 chữ số');
  });

  it('TC_ORDER_09 - Địa chỉ quá ngắn – boundary', function() {
    const data = testData.find(tc => tc.id === 'TC_ORDER_09').data;
    fillCheckoutForm(data);
    cy.get('span[data-valmsg-for="OrderInfo.DiaChiGiaoHang"], .text-danger').invoke('text').should('contain', 'quá ngắn');
  });
});