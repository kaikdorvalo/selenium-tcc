const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');
const axios = require('axios');
const { baseUrl, apiUrl } = require('../config/base-url');

describe('Editar disciplina', () => {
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

    test('Deve editar uma disciplina em um curso', async () => {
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

        const inputDisciplineName = await waitForVisibleElement(
            By.css('[data-testid="input-discipline-name"]')
        );

        const isInputDisabled = await inputDisciplineName.getAttribute('disabled');
        expect(isInputDisabled).toBeNull();

        await inputDisciplineName.clear();
        await inputDisciplineName.sendKeys('Disciplina teste editada');

        const disciplineNameValue = await inputDisciplineName.getAttribute('value');
        expect(disciplineNameValue).toBe('Disciplina teste editada');

        const btnDisciplineActionsSave = await waitForVisibleElement(
            By.css('[data-testid="btn-discipline-actions"]')
        );

        const isSaveEnabled = await btnDisciplineActionsSave.isEnabled();
        expect(isSaveEnabled).toBe(true);

        await btnDisciplineActionsSave.click();

        const disciplineListFinal = await waitForVisibleElement(
            By.css('[data-testid="discipline-list"]')
        );

        await driver.wait(async () => {
            try {
                const listText = await disciplineListFinal.getText();
                return listText.includes('Disciplina teste editada');
            } catch {
                return false;
            }
        }, 10000);

        const finalListText = await disciplineListFinal.getText();
        expect(finalListText).toContain('Disciplina teste editada');
    }, 60000);
});
