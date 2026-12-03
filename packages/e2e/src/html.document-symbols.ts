import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'html.document-symbols'

export const test: Test = async ({
  Editor,
  FileSystem,
  Locator,
  Main,
  Settings,
  expect,
}) => {
  // arrange
  await Settings.update({ 'breadcrumbs.enabled': true })
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/test.html`
  await FileSystem.writeFile(
    uri,
    `<body>
  <main id="app" class="layout wide">
    <p>hello</p>
  </main>
</body>`,
  )
  await Main.openUri(uri)

  // act
  await Editor.setCursor(2, 8)

  // assert
  const symbols = Locator('.EditorBreadcrumbSymbol')
  await expect(symbols).toHaveCount(3)
  await expect(symbols.nth(0)).toHaveText('body')
  await expect(symbols.nth(1)).toHaveText('main#app.layout.wide')
  await expect(symbols.nth(2)).toHaveText('p')
}
