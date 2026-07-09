import './commands'

// Giảm tốc độ thực thi của Cypress (Thêm delay 500ms vào các action cơ bản)
const COMMAND_DELAY = 500;
for (const command of ['visit', 'click', 'trigger', 'type', 'clear', 'reload']) {
    Cypress.Commands.overwrite(command, (originalFn, ...args) => {
        const origVal = originalFn(...args);
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(origVal);
            }, COMMAND_DELAY);
        });
    });
}

Cypress.on('uncaught:exception', (err, runnable) => {
  // returning false here prevents Cypress from failing the test
  // because of application side errors (like jQuery is not defined)
  return false;
});

Cypress.on('window:before:load', (win) => {
  // Gắn cờ vào localStorage trước khi trang load xong 
  // để file site.js của website nghĩ rằng popup đã được tắt
  win.localStorage.setItem('modalShown', 'true');
  
  // Vẫn chèn CSS phòng hờ
  const style = win.document.createElement('style');
  style.innerHTML = '#promoModal, .modal-overlay { display: none !important; }';
  win.document.head.appendChild(style);
});