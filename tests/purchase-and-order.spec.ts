import { randomUUID } from 'node:crypto';
import { expect, test, type Locator, type Page } from '@playwright/test';

function menuHeadings(page: Page) {
  return page.getByRole('heading', { name: "Today's Menu" })
    .locator('xpath=..')
    .getByRole('heading', { level: 3 });
}

function getMenuItems(responseBody: unknown): unknown[] {
  if (
    typeof responseBody !== 'object'
    || responseBody === null
    || !('data' in responseBody)
    || !Array.isArray(responseBody.data)
  ) {
    throw new Error('A resposta do menu deve conter uma lista de itens em "data".');
  }

  return responseBody.data;
}

async function openHome(page: Page) {
  const menuResponsePromise = page.waitForResponse(
    response => new URL(response.url()).pathname === '/api/daily-menu',
  );
  await page.goto('/');

  const menuResponse = await menuResponsePromise;
  expect(menuResponse.ok()).toBe(true);

  const responseBody: unknown = await menuResponse.json();
  const menuItems = getMenuItems(responseBody);
  expect(menuItems.length).toBeGreaterThan(0);

  return menuItems;
}

async function getPizzaByMenuIndex(page: Page, index: number) {
  const heading = menuHeadings(page).nth(index);
  await expect(heading).toBeVisible();
  const name = (await heading.innerText()).trim();
  const pizza = heading.locator('xpath=..');
  const quantityDisplay = pizza.locator('.quantity-display');
  const initialQuantity = (await quantityDisplay.innerText()).trim();
  expect(initialQuantity).toMatch(/^\d+$/);
  expect(initialQuantity).toBe('0');

  return { pizza, name };
}

async function addPizzaByMenuIndex(page: Page, index: number, quantity: number) {
  const selection = await getPizzaByMenuIndex(page, index);

  for (let i = 0; i < quantity; i++) {
    await selection.pizza.getByRole('button', { name: '+' }).click();
  }

  return selection;
}

async function setPizzaQuantity(pizza: Locator, quantity: number) {
  for (let i = 0; i < quantity; i++) {
    await pizza.getByRole('button', { name: '+' }).click();
  }
}

function cartItem(page: Page, name: string) {
  return page.locator('#cart-items .cart-item').filter({
    has: page.getByText(name, { exact: true }),
  });
}

function orderItem(page: Page, name: string) {
  return page.locator('#order-details .content-item').filter({
    has: page.getByText(name, { exact: true }),
  });
}

function orderInfoValue(page: Page, label: string) {
  return page.locator('#order-details .order-info-item').filter({
    has: page.getByText(label, { exact: true }),
  }).locator('.order-info-value');
}

function uniqueCustomerName(name: string) {
  return `${name}-${randomUUID()}`;
}

test.describe('1. Compra e consulta de pedido', () => {
  test('1.1 acessa a página e carrega o menu', async ({ page }) => {
    const menuItems = await openHome(page);

    await expect(page).toHaveTitle(/Awesome Pizza/);

    const headings = menuHeadings(page);
    await expect(headings).toHaveCount(menuItems.length);

    for (let index = 0; index < menuItems.length; index++) {
      const pizza = headings.nth(index).locator('xpath=..');
      await expect(headings.nth(index)).toBeVisible();
      await expect(pizza.getByRole('button', { name: '+' })).toBeVisible();
      await expect(pizza.getByRole('button', { name: '−' })).toBeVisible();
    }
  });

  test('1.2 exibe o carrinho vazio ao acessar', async ({ page }) => {
    await openHome(page);
    await expect(page.locator('#cart-items')).toContainText('Your cart is empty');
    await expect(page.locator('#total-items')).toHaveText('0');
    await expect(page.getByRole('button', { name: 'Place Order' })).toBeDisabled();
  });

  test('1.3 incrementa a quantidade de uma pizza', async ({ page }) => {
    await openHome(page);
    const selectedPizza = await getPizzaByMenuIndex(page, 0);
    await expect(selectedPizza.pizza.locator('.quantity-display')).toHaveText('0');

    await selectedPizza.pizza.getByRole('button', { name: '+' }).click();

    await expect(selectedPizza.pizza.locator('.quantity-display')).toHaveText('1');
    await expect(cartItem(page, selectedPizza.name).locator('.cart-item-quantity')).toHaveText('Quantity: 1');
    await expect(page.locator('#total-items')).toHaveText('1');
  });

  test('1.4 decrementa uma quantidade positiva', async ({ page }) => {
    await openHome(page);
    const selectedPizza = await getPizzaByMenuIndex(page, 0);
    await setPizzaQuantity(selectedPizza.pizza, 2);

    await selectedPizza.pizza.getByRole('button', { name: '−' }).click();

    await expect(selectedPizza.pizza.locator('.quantity-display')).toHaveText('1');
    await expect(cartItem(page, selectedPizza.name).locator('.cart-item-quantity')).toHaveText('Quantity: 1');
    await expect(page.locator('#total-items')).toHaveText('1');
  });

  test('1.5 monta carrinho com diferentes quantidades', async ({ page }) => {
    await openHome(page);
    const firstPizza = await addPizzaByMenuIndex(page, 0, 3);
    await firstPizza.pizza.getByRole('button', { name: '−' }).click();

    const secondPizza = await addPizzaByMenuIndex(page, 1, 2);
    await secondPizza.pizza.getByRole('button', { name: '−' }).click();

    await expect(firstPizza.pizza.locator('.quantity-display')).toHaveText('2');
    await expect(secondPizza.pizza.locator('.quantity-display')).toHaveText('1');
    await expect(page.locator('#cart-items .cart-item')).toHaveCount(2);
    await expect(cartItem(page, firstPizza.name).locator('.cart-item-quantity')).toHaveText('Quantity: 2');
    await expect(cartItem(page, secondPizza.name).locator('.cart-item-quantity')).toHaveText('Quantity: 1');
    await expect(page.locator('#total-items')).toHaveText('3');
  });

  test('1.6 envia um pedido', async ({ page }) => {
    await openHome(page);
    const firstPizza = await addPizzaByMenuIndex(page, 0, 2);
    const secondPizza = await addPizzaByMenuIndex(page, 1, 1);
    const customerName = uniqueCustomerName('Ana');
    await page.getByLabel('Your Name:').fill(customerName);

    await page.getByRole('button', { name: 'Place Order' }).click();

    const confirmation = page.getByText(/Order placed successfully!/);
    const orderDetails = page.locator('#order-details');
    await expect(confirmation).toBeVisible();
    await expect(orderDetails).toBeVisible();
    await expect(orderInfoValue(page, 'Customer')).toHaveText(customerName);
    await expect(orderDetails.locator('.status-badge')).toHaveText('RECEIVED');

    const orderId = (await orderInfoValue(page, 'Order ID').innerText()).trim();
    expect(orderId).not.toBe('');
    await expect(confirmation).toContainText(orderId);

    await expect(orderDetails.locator('.content-item')).toHaveCount(2);
    await expect(orderItem(page, firstPizza.name).locator('strong')).toHaveText('×2');
    await expect(orderItem(page, secondPizza.name).locator('strong')).toHaveText('×1');
    await expect(page.locator('#cart-items')).toContainText('Your cart is empty');
    await expect(page.locator('#total-items')).toHaveText('0');
    await expect(page.getByRole('button', { name: 'Place Order' })).toBeDisabled();
  });

  test('1.7 consulta um pedido existente pelo seu ID', async ({ page }) => {
    await openHome(page);
    const selectedPizza = await addPizzaByMenuIndex(page, 0, 2);
    const customerName = uniqueCustomerName('Carlos');
    await page.getByLabel('Your Name:').fill(customerName);
    await page.getByRole('button', { name: 'Place Order' }).click();

    const confirmation = page.getByText(/Order placed successfully!/);
    await expect(confirmation).toBeVisible();
    const orderId = (await orderInfoValue(page, 'Order ID').innerText()).trim();
    expect(orderId).not.toBe('');
    await expect(confirmation).toContainText(orderId);

    await page.reload();
    await page.getByLabel('Order ID:').fill(orderId);
    await page.getByRole('button', { name: 'Look Up Order' }).click();

    const orderDetails = page.locator('#order-details');
    await expect(orderDetails).toBeVisible();
    await expect(orderInfoValue(page, 'Order ID')).toHaveText(orderId);
    await expect(orderInfoValue(page, 'Customer')).toHaveText(customerName);
    await expect(orderInfoValue(page, 'Status')).toHaveText('RECEIVED');
    await expect(orderDetails.locator('.content-item')).toHaveCount(1);
    await expect(orderItem(page, selectedPizza.name).locator('strong')).toHaveText('×2');
  });
});
