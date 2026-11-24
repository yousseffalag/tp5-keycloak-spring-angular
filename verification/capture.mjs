import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const output = new URL('../docs/screenshots/', import.meta.url);
const credentials = JSON.parse(await readFile(new URL('../.run/credentials.json', import.meta.url), 'utf8'));
await mkdir(output, {recursive: true});
const browser = await chromium.launch({
  channel: process.env.CHROME_PATH ? undefined : 'chrome',
  executablePath: process.env.CHROME_PATH || undefined, headless: true
});
const app = 'http://localhost:4200';
const options = {viewport: {width: 1440, height: 930}, locale: 'fr-FR', deviceScaleFactor: 1};
const capture = (page, name) => page.screenshot({path: fileURLToPath(new URL(name, output)), animations: 'disabled'});
async function signIn(page, username, password) {
  await page.locator('#username').fill(username);
  await page.locator('#password').fill(password);
  await page.locator('#kc-login').click();
}
try {
  const customer = await browser.newContext(options);
  const page = await customer.newPage();
  await page.goto(app + '/orders');
  await page.locator('#username').waitFor();
  await capture(page, '01-keycloak-login.png');
  await signIn(page, 'user1', credentials.userPassword);
  await page.getByText('Registre des commandes').waitFor();
  assert.equal(await page.locator('tbody tr').count(), 6);
  await capture(page, '02-commandes.png');
  await page.getByRole('link', {name: 'BC-2406', exact: true}).click();
  await page.getByText('Carnet Atlas', {exact: true}).waitFor();
  assert.match(await page.locator('.total').innerText(), /740,00/);
  await capture(page, '03-detail.png');
  await page.getByRole('link', {name: /Clients/}).click();
  await page.getByText('Casablanca', {exact:true}).waitFor();
  await capture(page, '04-clients.png');
  await page.goto(app + '/products');
  await page.getByRole('heading', {name: /Accès réservé/}).waitFor();
  await capture(page, '05-acces-reserve.png');
  await page.getByRole('button', {name:'Déconnexion'}).click();
  await page.getByRole('button', {name:'Connexion', exact:true}).waitFor();
  await customer.close();

  const admin = await browser.newContext(options);
  const products = await admin.newPage();
  await products.goto(app + '/products');
  await signIn(products, 'user2', credentials.userPassword);
  await products.getByText('Jeté en coton', {exact:true}).waitFor();
  await capture(products, '06-produits.png');
  await admin.close();

  const realmAdmin = await browser.newContext(options);
  const roles = await realmAdmin.newPage();
  await roles.goto('http://localhost:8080/admin/master/console/#/bdcc-realm/roles');
  await signIn(roles, 'admin', credentials.admin);
  await roles.getByText('ADMIN', {exact:true}).first().waitFor();
  await roles.getByText('USER', {exact:true}).first().waitFor();
  await capture(roles, '07-roles-keycloak.png');
  console.log('Seven live screenshots saved. Role guards, catalogue, detail and logout passed.');
} finally {
  await browser.close();
}
