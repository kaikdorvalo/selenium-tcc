const { Builder, By, Key, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');

describe('Cadastro de curso', () => {
  let driver;

  beforeAll(async () => {
    try {
      const service = new chrome.ServiceBuilder(chromedriver.path);

      const options = new chrome.Options();
      options.addArguments('--no-sandbox');
      options.addArguments('--disable-dev-shm-usage');
      options.addArguments('--disable-gpu');
      options.addArguments('--disable-extensions');
      options.addArguments('--start-maximized');
      options.addArguments('--remote-allow-origins=*');

      console.log('Criando instância do driver...');
      driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .setChromeService(service)
        .build();

      console.log('Driver criado com sucesso!');

      await driver.manage().setTimeouts({
        implicit: 10000,
        pageLoad: 30000,
        script: 30000
      });

      console.log('Timeouts configurados.');
    } catch (error) {
      console.error('Erro ao inicializar o driver:', error);
      console.error('Stack trace:', error.stack);
      throw error;
    }
  }, 60000);

  afterAll(async () => {
    if (driver) {
      try {
        await driver.quit();
      } catch (error) {
        console.error('Erro ao fechar o driver:', error);
      }
    }
  });

  test('Deve cadastrar um novo curso com sucesso', async () => {
    await driver.get('http://localhost:5173');

    const inputNomeCurso = await driver.findElement(By.css('.input-nome-curso'));
    await inputNomeCurso.sendKeys('Curso teste');

    const inputCargaHoraria = await driver.findElement(By.css('.input-carga-horaria'));
    await inputCargaHoraria.sendKeys('50');

    const buttonCalendar = await driver.findElement(By.css('.button-open-calendar'));
    await buttonCalendar.click();

    await driver.sleep(1000);

    const selectAno = await driver.findElement(By.css('select'));
    await selectAno.sendKeys('2019');

    const buttonDia = await driver.findElement(By.xpath("//button[text()='15']"));
    await buttonDia.click();

    const buttonCriarCurso = await driver.findElement(By.xpath("//button[text()='Criar curso']"));
    await buttonCriarCurso.click();

    const buttonConfirmar = await driver.findElement(By.xpath("//button[text()='Confirmar']"));
    await buttonConfirmar.click();

    await driver.sleep(1000);

    const divCursos = await driver.findElement(By.css('.div-cursos'));
    const textCursos = await divCursos.getText();

    if (!textCursos.includes('Curso teste')) {
      throw new Error('Curso não cadastrado com sucesso');
    }
  }, 30000);
});