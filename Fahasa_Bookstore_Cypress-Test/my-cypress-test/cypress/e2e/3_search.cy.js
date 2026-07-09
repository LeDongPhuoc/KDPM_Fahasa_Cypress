describe('Search - Kiểm thử Tìm kiếm', () => {
  let testData;

  before(() => {
    cy.fixture('testdata').then((data) => {
      testData = data.Search;
    });
  });

  beforeEach(() => {
    cy.visit('/');
  });

  const performSearch = (keyword) => {
    if (keyword) {
      cy.clearAndType('input[name="query"]', keyword);
    } else {
      cy.get('input[name="query"]').should('be.visible').clear({force: true});
    }
    cy.get('.nav-search form button[type="submit"]').click({force: true});
  };

  it('TC_SEARCH_01 - Tìm kiếm hợp lệ', function() {
    const data = testData.find(tc => tc.id === 'TC_SEARCH_01');
    performSearch(data.keyword);
    cy.url().should('include', '/Product');
    cy.get('.product-card').should('have.length.greaterThan', 0);
  });

  it('TC_SEARCH_02 - Không tìm thấy', function() {
    const data = testData.find(tc => tc.id === 'TC_SEARCH_02');
    performSearch(data.keyword);
    cy.get('.product-card').should('not.exist');
  });

  it('TC_SEARCH_03 - Ký tự đặc biệt', function() {
    const data = testData.find(tc => tc.id === 'TC_SEARCH_03');
    performSearch(data.keyword);
    cy.get('.product-card').should('not.exist');
  });

  it('TC_SEARCH_04 - Bỏ trống ô search', function() {
    const data = testData.find(tc => tc.id === 'TC_SEARCH_04');
    performSearch(data.keyword);
    cy.url().should('match', /\/Product|$/);
  });

  it('TC_SEARCH_05 - Keyword quá dài (>100 ký tự)', function() {
    const data = testData.find(tc => tc.id === 'TC_SEARCH_05');
    performSearch(data.keyword);
    cy.get('.product-card').should('not.exist');
  });

  it('TC_SEARCH_06 - Keyword là chuỗi số', function() {
    const data = testData.find(tc => tc.id === 'TC_SEARCH_06');
    performSearch(data.keyword);
    cy.url().should('include', '/Product');
  });
});