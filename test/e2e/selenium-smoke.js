/**
 * Automated End-to-End (E2E) Smoke Test using Selenium WebDriver
 * CSE 3206 - Software Engineering Sessional
 * Target: Padachinho Footwear Platform
 */

// Dynamic imports keep this script runnable as CommonJS (`node test/e2e/selenium-smoke.js`)
// while avoiding `require()` calls under the repo's TypeScript ESLint rules.
(async () => {
  const { Builder, By, until } = await import("selenium-webdriver");
  const chrome = (await import("selenium-webdriver/chrome.js")).default;

  async function runSeleniumSmokeTest() {
    console.log("==================================================");
    console.log("Starting Selenium E2E Smoke Test for Padachinho...");
    console.log("==================================================");

    const options = new chrome.Options();
    options.addArguments("--headless=new"); // Run headless for CI / automation
    options.addArguments("--disable-gpu");
    options.addArguments("--no-sandbox");
    options.addArguments("--disable-dev-shm-usage");
    options.addArguments("--window-size=1280,800");

    let driver;
    const baseUrl = process.env.TEST_APP_URL || "http://localhost:3000";

    try {
      driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(options)
        .build();

      console.log(`1. Navigating to Store Homepage (${baseUrl})...`);
      await driver.get(baseUrl);

      // Wait for store content to render
      await driver.wait(until.elementLocated(By.tagName("body")), 10000);
      const title = await driver.getTitle();
      console.log(`   Page loaded successfully. Title: "${title}"`);

      // Verify presence of Announcement Bar
      console.log("2. Verifying Announcement Bar and Promotions...");
      const announcement = await driver.findElement(By.css("aside[aria-label='Store Announcements']"));
      const announcementText = await announcement.getText();
      if (announcementText.includes("PADACHINHO10")) {
        console.log("   Promotion code PADACHINHO10 detected in DOM.");
      } else {
        throw new Error("Announcement bar promotional text not found.");
      }

      // Verify Navigation to /shop
      console.log("3. Verifying Navigation to Shop Deals...");
      const shopLink = await driver.findElement(By.css("a[href='/shop']"));
      await shopLink.click();

      await driver.wait(until.urlContains("/shop"), 10000);
      console.log("   Successfully navigated to /shop.");

      // Verify footer branding
      console.log("4. Verifying Footer & Trust Badges...");
      const footer = await driver.findElement(By.tagName("footer"));
      const footerText = await footer.getText();
      if (footerText.includes("Nationwide Delivery") && footerText.includes("PADACHINHO")) {
        console.log("   Footer trust badges & brand copyright confirmed.");
      } else {
        throw new Error("Footer trust badges missing.");
      }

      console.log("==================================================");
      console.log(" ALL SELENIUM SMOKE TESTS PASSED SUCCESSFULLY! ");
      console.log("==================================================");
      process.exit(0);
    } catch (error) {
      console.error(" Selenium Test Encountered an Error:", error.message);
      if (error.message.includes("ECONNREFUSED") || error.message.includes("ERR_CONNECTION_REFUSED")) {
        console.warn("NOTE: Ensure Next.js dev server is running on http://localhost:3000 before running Selenium.");
      }
      process.exit(1);
    } finally {
      if (driver) {
        await driver.quit();
      }
    }
  }

  await runSeleniumSmokeTest();
})().catch((error) => {
  console.error(" Selenium smoke test failed to start:", error);
  process.exit(1);
});
