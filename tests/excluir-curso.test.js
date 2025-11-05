const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');

describe('Exclusão de curso', () => {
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

    test('Deve excluir um curso', async () => {
        await driver.get('http://localhost:5173');

        await driver.findElement(By.css('.input-nome-curso')).sendKeys('Curso teste 6');
        await driver.findElement(By.css('.input-carga-horaria')).sendKeys('50');

        await driver.findElement(By.css('.button-open-calendar')).click();
        await driver.sleep(1000);

        const selectAno = await driver.findElement(By.css('select'));
        await selectAno.sendKeys('2019');
        await driver.findElement(By.xpath("//button[text()='15']")).click();

        await driver.findElement(By.xpath("//button[text()='Criar curso']")).click();
        await driver.findElement(By.xpath("//button[text()='Confirmar']")).click();

        await driver.sleep(1000);

        const cursoTituloDiv = await driver.wait(
            until.elementLocated(By.xpath("//div[contains(text(), 'Curso teste 6')]")),
            10000
        );
        await driver.wait(until.elementIsVisible(cursoTituloDiv), 5000);

        let divCurso = await driver.wait(
            until.elementLocated(By.xpath("//div[contains(text(), 'Curso teste 6')]")),
            10000
        );

        let parentCard = await divCurso.findElement(By.xpath('..'));

        let header = await parentCard.findElement(By.xpath(".//div[@id='card-header']"));
        let headerButtons = await header.findElements(By.xpath(".//button"));
        await headerButtons[0].click();
        await driver.sleep(500);

        const deleteButton = await driver.wait(
            until.elementLocated(By.css('.btn-delete-course')),
            10000
        );
        await driver.wait(until.elementIsVisible(deleteButton), 5000);
        await deleteButton.click();

        await driver.findElement(By.xpath("//button[text()='Confirmar']")).click();

        await driver.sleep(1000);
    }, 60000);
});

