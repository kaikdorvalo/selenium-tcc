const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');
const axios = require('axios');
const { baseUrl, apiUrl } = require('../config/base-url');

describe('Editar curso', () => {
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

    test('Deve editar um curso existente', async () => {
        await driver.get(baseUrl);

        const coursesList = await waitForVisibleElement(
            By.css('[data-testid="courses-list"]')
        );
        expect(coursesList).toBeDefined();

        const btnSaveOrEdit = await waitForVisibleElement(
            By.css('[data-testid="btn-save-or-edit"]')
        );
        await btnSaveOrEdit.click();

        const inputEditCourseName = await waitForVisibleElement(
            By.css('[data-testid="input-edit-course-name"]')
        );
        await inputEditCourseName.clear();
        await inputEditCourseName.sendKeys('Curso Teste Editado');

        const courseNameValue = await inputEditCourseName.getAttribute('value');
        expect(courseNameValue).toBe('Curso Teste Editado');

        const inputEditCourseWorkload = await waitForVisibleElement(
            By.css('[data-testid="input-edit-course-workload"]')
        );
        await inputEditCourseWorkload.clear();
        await inputEditCourseWorkload.sendKeys('60');

        const workloadValue = await inputEditCourseWorkload.getAttribute('value');
        expect(workloadValue).toBe('60');

        const btnOpenCalendarEdit = await waitForVisibleElement(
            By.css('[data-testid="btn-open-calendar-edit-course"]')
        );
        await btnOpenCalendarEdit.click();

        await driver.wait(
            until.elementLocated(By.css('select')),
            10000
        );
        const selects = await driver.findElements(By.css('select'));

        if (selects.length >= 1) {
            await selects[0].sendKeys('9');
        }

        if (selects.length >= 2) {
            await selects[1].sendKeys('2018');
        }

        const buttonDay = await driver.wait(
            until.elementLocated(By.xpath("//button[text()='9']")),
            10000
        );
        await driver.wait(until.elementIsVisible(buttonDay), 5000);
        await buttonDay.click();

        const btnSaveOrEditFinal = await waitForVisibleElement(
            By.css('[data-testid="btn-save-or-edit"]')
        );

        const isEnabled = await btnSaveOrEditFinal.isEnabled();
        expect(isEnabled).toBe(true);

        await btnSaveOrEditFinal.click();

        const coursesListFinal = await waitForVisibleElement(
            By.css('[data-testid="courses-list"]')
        );

        await driver.wait(async () => {
            try {
                const listText = await coursesListFinal.getText();
                return listText.includes('Curso Teste Editado') && listText.includes('60');
            } catch {
                return false;
            }
        }, 10000);

        const finalListText = await coursesListFinal.getText();
        expect(finalListText).toContain('Curso Teste Editado');
        expect(finalListText).toContain('60');
    }, 60000);
});
