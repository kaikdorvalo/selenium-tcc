const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');
const axios = require('axios');
const { baseUrl, apiUrl } = require('../config/base-url');

describe('Exclusão de disciplina', () => {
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
            const courseResponse = await axios.post(`${apiUrl}/courses`, {
                name: 'Curso Teste',
                workload: 50,
                startDate: '2019-11-15'
            });

            await axios.post(`${apiUrl}/course-disciplines/disciplines`, {
                id: courseResponse.data._id,
                name: 'Disciplina teste'
            });
        } catch (error) {
            console.warn('Erro ao preparar dados do teste:', error.message);
        }
    });

    test('Deve excluir uma disciplina em um curso', async () => {
        await driver.get(baseUrl);

        const disciplineList = await waitForVisibleElement(
            By.css('[data-testid="discipline-list"]')
        );
        expect(disciplineList).toBeDefined();

        const btnDisciplineActions = await waitForVisibleElement(
            By.css('[data-testid="btn-discipline-actions"]')
        );

        const isEnabled = await btnDisciplineActions.isEnabled();
        expect(isEnabled).toBe(true);

        await btnDisciplineActions.click();

        const btnDeleteDiscipline = await waitForVisibleElement(
            By.css('[data-testid="btn-delete-discipline"]')
        );

        const isDeleteDisabled = await btnDeleteDiscipline.getAttribute('disabled');
        expect(isDeleteDisabled).toBeNull();

        await btnDeleteDiscipline.click();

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

        const disciplineListFinal = await waitForVisibleElement(
            By.css('[data-testid="discipline-list"]')
        );

        const finalListText = await disciplineListFinal.getText();
        expect(finalListText).not.toContain('Disciplina teste');
    }, 60000);
});
