const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');

describe('Editar curso', () => {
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

    test('Deve editar um curso existente', async () => {
        await driver.get('http://localhost:5173');

        await driver.findElement(By.css('.input-nome-curso')).sendKeys('Curso teste 3');
        await driver.findElement(By.css('.input-carga-horaria')).sendKeys('50');

        await driver.findElement(By.css('.button-open-calendar')).click();
        await driver.sleep(1000);

        const selectAno = await driver.findElement(By.css('select'));
        await selectAno.sendKeys('2019');
        await driver.findElement(By.xpath("//button[text()='15']")).click();

        await driver.findElement(By.xpath("//button[text()='Criar curso']")).click();
        await driver.findElement(By.xpath("//button[text()='Confirmar']")).click();
        await driver.sleep(1000);

        await driver.findElement(By.css('.input-nome-curso')).clear();
        await driver.findElement(By.css('.input-carga-horaria')).clear();

        const divCurso = await driver.wait(
            until.elementLocated(By.xpath("//div[contains(text(), 'Curso teste 3')]")),
            10000
        );

        const parentCard = await divCurso.findElement(By.xpath('..'));

        const header = await parentCard.findElement(By.xpath(".//div[@id='card-header']"));
        const headerButtons = await header.findElements(By.xpath(".//button"));
        if (headerButtons.length === 0) {
            throw new Error('Nenhum botão encontrado no header do card do curso.');
        }
        await headerButtons[0].click();

        const inputNome = await parentCard.findElement(By.xpath(".//input[@placeholder='Nome do curso']"));
        await inputNome.clear();
        await inputNome.sendKeys('Curso teste 3 editado');

        const inputCarga = await parentCard.findElement(By.xpath(".//input[@placeholder='Carga horária']"));
        await inputCarga.clear();
        await inputCarga.sendKeys('60');

        await driver.sleep(1000);

        await parentCard.findElement(By.css('.button-open-calendar-editar')).click();

        const selectAnoEditar = await driver.findElement(By.css('select'));
        await selectAnoEditar.sendKeys('2023');
        await driver.findElement(By.xpath("//button[text()='17']")).click();

        const headerEditar = await parentCard.findElement(By.xpath(".//div[@id='card-header']"));
        const headerButtonsEditar = await headerEditar.findElements(By.xpath(".//button"));
        if (headerButtonsEditar.length === 0) {
            throw new Error('Nenhum botão encontrado no header após edição.');
        }
        await headerButtonsEditar[1].click();

        await driver.sleep(1000);
    }, 60000);
});
