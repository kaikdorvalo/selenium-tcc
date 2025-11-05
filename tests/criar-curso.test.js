const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');
const axios = require('axios');
const { baseUrl, apiUrl } = require('../config/base-url');

describe('Cadastro de curso', () => {
  let driver;

  const waitForVisibleElement = async (locator, timeout = 10000) => {
    const element = await driver.wait(
      until.elementLocated(locator),
      timeout
    );
    await driver.wait(until.elementIsVisible(element), timeout);
    return element;
  };

  const waitForClickableElement = async (locator, timeout = 10000) => {
    const element = await driver.wait(
      until.elementLocated(locator),
      timeout
    );
    await driver.wait(until.elementIsVisible(element), timeout);
    await driver.wait(async () => {
      try {
        return await element.isEnabled();
      } catch {
        return false;
      }
    }, timeout);
    return element;
  };

  beforeAll(async () => {
    const service = new chrome.ServiceBuilder(chromedriver.path);
    const options = new chrome.Options();
    options.addArguments('--no-sandbox', '--disable-dev-shm-usage', '--start-maximized');

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .setChromeService(service)
      .build();

    await driver.manage().setTimeouts({
      implicit: 10000,
      pageLoad: 30000,
      script: 30000,
    });
  }, 60000);

  afterAll(async () => {
    if (driver) await driver.quit();
  });

  beforeEach(async () => {
    try {
      await axios.delete(`${apiUrl}/reset-db`);
    } catch (error) {
      console.warn('Erro ao resetar banco de dados:', error.message);
    }
  });

  test('Deve cadastrar um novo curso com sucesso', async () => {
    await driver.get(baseUrl);

    const inputCourseName = await waitForVisibleElement(
      By.css('[data-testid="input-course-name"]')
    );
    await inputCourseName.sendKeys('Curso teste');

    const courseNameValue = await inputCourseName.getAttribute('value');
    expect(courseNameValue).toBe('Curso teste');

    const inputWorkload = await waitForVisibleElement(
      By.css('[data-testid="input-course-workload"]')
    );

    const workloadType = await inputWorkload.getAttribute('type');
    expect(workloadType).toBe('number');

    await inputWorkload.sendKeys('50');

    const workloadValue = await inputWorkload.getAttribute('value');
    expect(workloadValue).toBe('50');

    const buttonCalendar = await waitForVisibleElement(
      By.css('[data-testid="button-open-calendar"]')
    );

    const isCalendarDisabled = await buttonCalendar.getAttribute('disabled');
    expect(isCalendarDisabled).toBeNull();

    await buttonCalendar.click();

    await driver.wait(
      until.elementLocated(By.css('select')),
      10000
    );
    const selectAno = await driver.findElement(By.css('select'));
    await selectAno.sendKeys('2019');

    const buttonDay = await driver.wait(
      until.elementLocated(By.xpath("//button[text()='15']")),
      10000
    );
    await driver.wait(until.elementIsVisible(buttonDay), 5000);
    await buttonDay.click();

    const buttonSubmit = await waitForVisibleElement(
      By.css('[data-testid="button-submit"]')
    );
    await buttonSubmit.click();

    const buttonConfirm = await waitForVisibleElement(
      By.css('[data-testid="button-confirm-alert"]')
    );
    await buttonConfirm.click();

    const notification = await waitForVisibleElement(
      By.css('[aria-label="Notifications alt+T"]')
    );
    expect(notification).toBeDefined();
  }, 60000);
});
