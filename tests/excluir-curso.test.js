const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');
const axios = require('axios');
const { baseUrl, apiUrl } = require('../config/base-url');

describe('Exclusão de curso', () => {
    let driver;

    const waitForVisibleElement = async (locator, timeout = 10000) => {
        const element = await driver.wait(
            until.elementLocated(locator),
            timeout
        );
        await driver.wait(until.elementIsVisible(element), timeout);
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
            await axios.post(`${apiUrl}/courses`, {
                name: 'Curso Teste',
                workload: 50,
                startDate: '2019-11-15'
            });
        } catch (error) {
            console.warn('Erro ao preparar dados do teste:', error.message);
        }
    });

    test('Deve excluir um curso', async () => {
        await driver.get(baseUrl);

        const coursesList = await waitForVisibleElement(
            By.css('[data-testid="courses-list"]')
        );
        expect(coursesList).toBeDefined();

        const btnSaveOrEdit = await waitForVisibleElement(
            By.css('[data-testid="btn-save-or-edit"]')
        );

        const isEnabled = await btnSaveOrEdit.isEnabled();
        expect(isEnabled).toBe(true);

        await btnSaveOrEdit.click();

        const btnDeleteCourse = await waitForVisibleElement(
            By.css('[data-testid="btn-delete-course"]')
        );

        const isDeleteEnabled = await btnDeleteCourse.isEnabled();
        expect(isDeleteEnabled).toBe(true);

        await btnDeleteCourse.click();

        const buttonConfirm = await waitForVisibleElement(
            By.css('[data-testid="button-confirm-alert"]')
        );

        const isConfirmDisabled = await buttonConfirm.getAttribute('disabled');
        expect(isConfirmDisabled).toBeNull();

        await buttonConfirm.click();

        const notification = await waitForVisibleElement(
            By.css('[aria-label="Notifications alt+T"]')
        );
        expect(notification).toBeDefined();
    }, 60000);
});
