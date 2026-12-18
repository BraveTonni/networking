import { expect, test } from "@playwright/test";

async function createPerson(page: any, displayName: string) {
  await page.getByRole("button", { name: /Человек/ }).click();
  await page.getByLabel("Отображаемое имя").fill(displayName);
  await page.getByRole("button", { name: /^Создать$/ }).click();
  await expect(page.getByText(displayName).first()).toBeVisible();
}

async function openPerson(page: any, displayName: string) {
  await page.locator("button").filter({ hasText: displayName }).first().click();
  await expect(page.getByText(displayName, { exact: false })).toBeVisible();
}

test.describe("Network MVP (E2E)", () => {
  test.use({ baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000" });

  test("основной сценарий: создать человека, узел, связь, профиль, досье, группа, перезагрузка", async ({ page }) => {
    await page.goto("/");

    // 1. Создание человека и появление узла
    await createPerson(page, "Алексей Иванов");
    const nodesAfterCreate = await page.evaluate(() => (window as any).__cy?.nodes().length ?? 0);
    expect(nodesAfterCreate).toBeGreaterThanOrEqual(1);

    // 2. Второй человек и связь
    await createPerson(page, "Борис Петров");
    await page.getByRole("button", { name: /Связь/ }).click();
    await page.getByLabel("От").selectOption({ label: "Алексей Иванов" });
    await page.getByLabel("Кому").selectOption({ label: "Борис Петров" });
    await page.getByLabel("Тип связи").fill("Друзья");
    await page.getByRole("button", { name: /^Создать$/ }).click();
    const edgesAfter = await page.evaluate(() => (window as any).__cy?.edges().length ?? 0);
    expect(edgesAfter).toBeGreaterThanOrEqual(1);

    // 3. Выбор человека на графе и открытие 사이드бара через панель людей
    await openPerson(page, "Алексей Иванов");
    await expect(page.locator("aside").getByText("Алексей Иванов")).toBeVisible();

    // 4. Открытие профиля и досье
    await page.getByRole("button", { name: /Посмотреть подробнее/ }).click();
    await page.getByRole("button", { name: /Редактировать/ }).first().click();
    await page.getByRole("textbox", { name: /досье/i }).fill("# Алексей Иванов\n\n## Биография\n\nТестовая запись из E2E.");
    await page.getByRole("button", { name: /^Сохранить$/ }).click();
    await expect(page.getByText("Тестовая запись из E2E.")).toBeVisible();

    // 5. Группа и добавление в неё
    await page.getByRole("button", { name: /Группа/ }).click();
    await page.getByLabel("Название группы").fill("Друзья");
    await page.getByRole("button", { name: /^Создать$/ }).click();
    await expect(page.getByText("Друзья")).toBeVisible();

    await openPerson(page, "Алексей Иванов");
    await page.getByRole("button", { name: /Редактировать/ }).first().click();
    await page.getByRole("checkbox", { name: "Друзья" }).check();
    await page.getByRole("button", { name: /^Сохранить$/ }).click();
    await page.getByRole("button", { name: /Посмотреть подробнее/ }).click();
    await expect(page.getByText("Друзья")).toBeVisible();

    // 6. Поиск пути
    await page.getByRole("button", { name: /route/i }).first().click();
    await page.getByLabel("От кого").selectOption({ label: "Алексей Иванов" });
    await page.getByLabel("К кому").selectOption({ label: "Борис Петров" });
    await page.getByRole("button", { name: /Найти путь/ }).click();
    await expect(page.getByText("Путь")).toBeVisible();

    // 7. Перезагрузка и сохранность данных
    await page.reload();
    await createPerson(page, "Проверка перезагрузки");
    await expect(page.getByText("Алексей Иванов")).toBeVisible();
    await expect(page.getByText("Борис Петров")).toBeVisible();
    const nodesAfterReload = await page.evaluate(() => (window as any).__cy?.nodes().length ?? 0);
    expect(nodesAfterReload).toBeGreaterThanOrEqual(2);
  });
});
