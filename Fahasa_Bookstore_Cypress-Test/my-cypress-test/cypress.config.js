const { defineConfig } = require("cypress");
const { execSync } = require("child_process");

module.exports = defineConfig({
  allowCypressEnv: false,
  e2e: {
    baseUrl: 'http://localhost:5244',
    defaultCommandTimeout: 10000, 
    pageLoadTimeout: 60000, 
    experimentalRunAllSpecs: true,
    setupNodeEvents(on, config) {
      on('task', {
        resetDatabaseUser() {
          try {
            const queries = [
              "SET QUOTED_IDENTIFIER ON",
              "DELETE FROM GioHangItem WHERE AccountId IN (SELECT ID FROM Accounts WHERE Gmail IN ('user@gmail.com', 'existing@gmail.com', 'user123@gmail.com', 'phu123@gmail.com'))",
              "DELETE FROM Accounts WHERE Gmail IN ('user@gmail.com', 'existing@gmail.com', 'user123@gmail.com', 'phu123@gmail.com')"
            ];
            const sqlQuery = queries.join("; ");
            execSync(`sqlcmd -S . -d CNPM_LIBRARY_MANAGEMENT -Q "${sqlQuery}"`);
            return true;
          } catch (err) {
            console.error("Database reset error:", err.message);
            return false;
          }
        },
        clearCart() {
          try {
            const sqlQuery = "SET QUOTED_IDENTIFIER ON; DELETE FROM GioHangItem";
            execSync(`sqlcmd -S . -d CNPM_LIBRARY_MANAGEMENT -Q "${sqlQuery}"`);
            return true;
          } catch (err) {
            console.error("Cart clear error:", err.message);
            return false;
          }
        }
      });
    },
  },
});