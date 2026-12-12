import { expect, test } from '@playwright/test'

for (const width of [390, 913, 1440]) {
  test(`Mexico's meeting stays visible across country selections at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/ru/#geography')
    const geography = page.locator('#geography')
    const story = geography.getByRole('article', { name: 'Ледовый спорт в Мексике' })
    await expect(story).toBeVisible()
    await geography.getByRole('button', { name: 'Китай', exact: true }).click()
    await expect(geography.locator('#country-description')).toContainText('Китай')
    await expect(story).toBeVisible()

    const image = story.locator('.meeting-photo img')
    await expect(image).toBeVisible()
    const box = await image.boundingBox()
    expect(box!.width / box!.height).toBeCloseTo(3 / 4, 2)
    const card = await story.locator('.meeting-letter-card').boundingBox()
    if (width > 390) {
      expect(card!.y).toBeCloseTo(box!.y, 0)
      expect(card!.height).toBeCloseTo(box!.height, 0)
    } else {
      expect(card!.y).toBeGreaterThan(box!.y + box!.height)
    }
    const photo = story.getByRole('button', { name: 'Увеличить фотографию встречи' })
    await photo.click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: '1:1' }).click()
    await expect.poll(() => dialog.locator('img').evaluate(img => img.clientWidth)).toBe(4284)
    await page.keyboard.press('Escape')
    await expect(photo).toBeFocused()

    const scan = story.getByRole('button', { name: 'Открыть скан письма' })
    await scan.click()
    const versions = dialog.getByRole('group', { name: 'Версия письма' }).getByRole('button')
    await expect(versions).toHaveText(['Оригинал (ES)', 'Русский перевод'])
    await expect(versions.first()).toHaveAttribute('aria-pressed', 'true')
    await expect(dialog.getByRole('link')).toHaveCount(0)
    await versions.last().click()
    await expect(dialog.getByText('Уважаемый господин Глазов!')).toBeVisible()
    await versions.first().click()
    await expect(dialog.getByRole('img')).toBeVisible()
    await dialog.getByRole('button', { name: 'Закрыть' }).click()
    await expect(scan).toBeFocused()

    await story.getByRole('button', { name: 'Прочитать перевод письма' }).click()
    await expect(versions.last()).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Escape')
    await expect(page.locator('body')).not.toHaveClass('dialog-open')
  })
}
