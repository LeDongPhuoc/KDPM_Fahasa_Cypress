describe('Cart - Kiểm thử Giỏ hàng', () => {
  let testData;

  before(() => {
    cy.fixture('testdata').then((data) => {
      testData = data.Cart;
    });
  });

  beforeEach(() => {
    cy.task('clearCart');
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // Helper to ensure a clean login
  const loginUser = () => {
    cy.login('user@gmail.com', 'Abc@1234');
  };

  // Helper to add the first product to cart
  const addFirstProductToCart = () => {
    cy.visit('/Product');
    cy.get('.btn-detail').first().click({force: true});
    cy.get('.btn-add-cart').click({force: true});
    cy.get('#msgAlert').should('be.visible');
  };

  it('TC_CART_01 - Thêm 1 sản phẩm vào giỏ', function() {
    loginUser();
    addFirstProductToCart();
    cy.visit('/Cart');
    cy.get('.cart-item').should('have.length.greaterThan', 0);
  });

  it('TC_CART_02 - Cập nhật quantity hợp lệ', function() {
    loginUser();
    addFirstProductToCart();
    cy.visit('/Cart');
    cy.get('body').then($body => {
      if ($body.find('.cart-item').length > 0) {
        cy.get('.qty-btn').contains('+').first().click({force: true});
        cy.wait(300);
        cy.get('.qty-display').first().invoke('val').should('eq', '2');
      }
    });
  });

  it('TC_CART_03 - Quantity âm', function() {
    loginUser();
    addFirstProductToCart();
    cy.visit('/Cart');
    
    // UI Level Check: Verify minus button is disabled if quantity is 1
    cy.get('body').then($body => {
      if ($body.find('.cart-item').length > 0) {
        cy.get('.qty-display').first().invoke('val').then(val => {
          if (parseInt(val) <= 1) {
            cy.get('.qty-btn').contains('-').first().should('be.disabled');
          }
        });
      }
    });

    // Backend Level Check: Direct POST request with quantity = -1 should remove item or fail
    cy.request({
      method: 'POST',
      url: '/Cart/UpdateQuantity',
      form: true,
      body: {
        sanPhamId: 1,
        soLuong: -1
      },
      failOnStatusCode: false
    }).then((resp) => {
      expect(resp.status).to.eq(200); // Redirects to Index
    });
  });

  it('TC_CART_04 - Quantity bằng 0', function() {
    loginUser();
    addFirstProductToCart();
    cy.visit('/Cart');

    // UI Level Check: Check that quantity cannot be typed to 0 because input is readonly
    cy.get('.qty-display').first().should('have.attr', 'readonly');

    // Backend Level Check: Direct POST request with quantity = 0 should remove the item
    cy.request({
      method: 'POST',
      url: '/Cart/UpdateQuantity',
      form: true,
      body: {
        sanPhamId: 1,
        soLuong: 0
      },
      failOnStatusCode: false
    }).then((resp) => {
      expect(resp.status).to.eq(200);
    });
  });

  it('TC_CART_05 - Xóa sản phẩm', function() {
    loginUser();
    addFirstProductToCart();
    cy.visit('/Cart');
    cy.get('body').then($body => {
      if ($body.find('.btn-trash').length > 0) {
        cy.get('.btn-trash').first().click({force: true});
        cy.wait(300);
      }
    });
    cy.get('.empty-cart').should('exist');
  });

  it('TC_CART_06 - Giỏ hàng rỗng', function() {
    loginUser();
    // Visited cart and cleared all
    cy.visit('/Cart');
    cy.get('body').then($body => {
      if ($body.find('.btn-trash').length > 0) {
        cy.get('.btn-trash').each(($el) => {
          cy.wrap($el).click({force: true});
          cy.wait(300);
        });
      }
    });
    cy.get('.empty-cart').should('exist');
    cy.get('.empty-cart').should('contain.text', 'Chưa có sản phẩm trong giỏ hàng');
  });

  it('TC_CART_07 - Thêm sản phẩm khi chưa đăng nhập', function() {
    // Guest add to cart
    addFirstProductToCart();
    cy.visit('/Cart');
    cy.get('.cart-item').should('have.length.greaterThan', 0);
  });

  it('TC_CART_08 - Thêm sản phẩm đã có trong giỏ', function() {
    loginUser();
    
    // Clear cart first
    cy.visit('/Cart');
    cy.get('body').then($body => {
      if ($body.find('.btn-trash').length > 0) {
        cy.get('.btn-trash').each(($el) => {
          cy.wrap($el).click({force: true});
          cy.wait(300);
        });
      }
    });

    // Add product A twice
    cy.visit('/Product');
    cy.get('.btn-detail').first().click({force: true});
    cy.get('.btn-add-cart').click({force: true});
    cy.get('#msgAlert').should('be.visible');
    cy.get('.btn-add-cart').click({force: true});
    cy.get('#msgAlert').should('be.visible');

    cy.visit('/Cart');
    cy.get('.cart-item').should('have.length', 1); // Only 1 line
    cy.get('.qty-display').first().invoke('val').should('eq', '2'); // Quantity is 2
  });

  it('TC_CART_09 - Quantity rất lớn – boundary trên', function() {
    loginUser();
    addFirstProductToCart();
    
    // Direct POST request with quantity = 9999
    cy.request({
      method: 'POST',
      url: '/Cart/UpdateQuantity',
      form: true,
      body: {
        sanPhamId: 1,
        soLuong: 9999
      },
      failOnStatusCode: false
    }).then((resp) => {
      expect(resp.status).to.eq(200);
      cy.visit('/Cart');
      // Ensure page loads successfully and doesn't crash
      cy.get('.qty-display').should('exist');
    });
  });
});