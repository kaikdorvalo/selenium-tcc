const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');
const axios = require('axios');
const { baseUrl, apiUrl } = require('../config/base-url');

describe('Criar disciplina', () => {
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

    test('Deve criar disciplina em um curso', async () => {
        await driver.get(baseUrl);

        const btnCreateDiscipline = await waitForVisibleElement(
            By.css('[data-testid="btn-create-discipline"]')
        );

        const isDisabled = await btnCreateDiscipline.getAttribute('disabled');
        expect(isDisabled).toBeNull();

        await btnCreateDiscipline.click();

        const inputDisciplineName = await waitForVisibleElement(
            By.css('[data-testid="input-discipline-name"]')
        );
        await inputDisciplineName.sendKeys('Disciplina teste');

        const disciplineNameValue = await inputDisciplineName.getAttribute('value');
        expect(disciplineNameValue).toBe('Disciplina teste');

        const btnDisciplineActions = await waitForVisibleElement(
            By.css('[data-testid="btn-discipline-actions"]')
        );

        const isActionsDisabled = await btnDisciplineActions.getAttribute('disabled');
        expect(isActionsDisabled).toBeNull();

        await btnDisciplineActions.click();

        const disciplineList = await waitForVisibleElement(
            By.css('[data-testid="discipline-list"]')
        );

        await driver.wait(async () => {
            try {
                const listText = await disciplineList.getText();
                return listText.includes('Disciplina teste');
            } catch {
                return false;
            }
        }, 10000);

        const listText = await disciplineList.getText();
        expect(listText).toContain('Disciplina teste');
    }, 60000);
});
