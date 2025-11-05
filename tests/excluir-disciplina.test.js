const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');

describe('Exclusão de disciplina', () => {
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

    test('Deve excluir uma disciplina em um curso', async () => {
        await driver.get('http://localhost:5173');

        await driver.findElement(By.css('.input-nome-curso')).sendKeys('Curso teste 5');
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
            until.elementLocated(By.xpath("//div[contains(text(), 'Curso teste 5')]")),
            10000
        );
        await driver.wait(until.elementIsVisible(cursoTituloDiv), 5000);

        const courseCard = await cursoTituloDiv.findElement(
            By.xpath("ancestor::div[contains(@class,'w-80')][1]")
        );

        await driver.sleep(500);

        const addDisciplineButton = await courseCard.findElement(By.id('btn-criar-disciplina'));
        await addDisciplineButton.click();

        await driver.sleep(500);

        const disciplineCards = await courseCard.findElements(By.css('.discipline-card'));
        if (disciplineCards.length === 0) {
            throw new Error('Nenhum card de disciplina encontrado dentro do curso.');
        }

        const lastDisciplineCard = disciplineCards[disciplineCards.length - 1];
        const inputDisciplina = await lastDisciplineCard.findElement(By.css('input'));
        await inputDisciplina.sendKeys('Disciplina teste');

        let saveButtons = await lastDisciplineCard.findElements(
            By.xpath(".//button[.//svg[contains(@class,'lucide-save')]]")
        );
        if (saveButtons.length === 0) {
            const headerButtons = await lastDisciplineCard.findElements(
                By.xpath(".//*[contains(@class,'card-header') or contains(@class,'CardHeader') or self::header]//button")
            );
            if (headerButtons.length === 0) {
                saveButtons = await lastDisciplineCard.findElements(By.xpath(".//button"));
                if (saveButtons.length === 0) {
                    throw new Error('Botão de salvar disciplina não encontrado no card da disciplina.');
                }
                await saveButtons[0].click();
            } else {
                await headerButtons[0].click();
            }
        } else {
            await saveButtons[saveButtons.length - 1].click();
        }

        await driver.sleep(1000);

        const disciplineCardsAfterSave = await courseCard.findElements(By.css('.discipline-card'));
        if (disciplineCardsAfterSave.length === 0) {
            throw new Error('Nenhum card de disciplina encontrado após salvar.');
        }
        const lastDisciplineCardAfterSave = disciplineCardsAfterSave[disciplineCardsAfterSave.length - 1];

        const editButton = await lastDisciplineCardAfterSave.findElement(
            By.css('.discipline-action')
        );
        await editButton.click();

        await driver.sleep(500);

        const deleteButton = await driver.wait(
            until.elementLocated(By.css('.btn-delete-discipline')),
            10000
        );
        await driver.wait(until.elementIsVisible(deleteButton), 5000);
        await deleteButton.click();

        await driver.findElement(By.xpath("//button[text()='Confirmar']")).click();

        await driver.sleep(1000);
    }, 60000);
});

