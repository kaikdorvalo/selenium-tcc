const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');

describe('Listagem de curso', () => {
    let driver;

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

    test('Deve listar os cursos cadastrados', async () => {
        await driver.get('http://localhost:5173');

        await driver.findElement(By.css('.input-nome-curso')).sendKeys('Curso teste 7');
        await driver.findElement(By.css('.input-carga-horaria')).sendKeys('50');

        await driver.findElement(By.css('.button-open-calendar')).click();
        await driver.sleep(1000);

        const selectAno = await driver.findElement(By.css('select'));
        await selectAno.sendKeys('2019');
        await driver.findElement(By.xpath("//button[text()='15']")).click();

        await driver.findElement(By.xpath("//button[text()='Criar curso']")).click();
        await driver.findElement(By.xpath("//button[text()='Confirmar']")).click();

        await driver.sleep(1000);

        await driver.get('http://localhost:5173');

        await driver.findElement(By.css('.input-nome-curso')).sendKeys('Curso teste 8');
        await driver.findElement(By.css('.input-carga-horaria')).sendKeys('50');

        await driver.findElement(By.css('.button-open-calendar')).click();
        await driver.sleep(1000);

        const selectAno2 = await driver.findElement(By.css('select'));
        await selectAno2.sendKeys('2019');
        await driver.findElement(By.xpath("//button[text()='15']")).click();

        await driver.findElement(By.xpath("//button[text()='Criar curso']")).click();
        await driver.findElement(By.xpath("//button[text()='Confirmar']")).click();

        await driver.sleep(1000);

        const divCursos = await driver.wait(
            until.elementLocated(By.css('.div-cursos')),
            10000
        );
        await driver.wait(until.elementIsVisible(divCursos), 5000);

        const cursos = await divCursos.findElements(By.xpath('./child::*'));
        expect(cursos.length).toBeGreaterThanOrEqual(2);
    }, 60000);
});

