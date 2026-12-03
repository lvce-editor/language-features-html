import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'html.hover'

export const test: Test = async ({
  Command,
  Editor,
  FileSystem,
  Locator,
  Main,
  Settings,
  expect,
}) => {
  // arrange
  await Settings.update({ 'editor.hover': true, 'editor.hoverDelay': 10 })
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/test.html`
  await FileSystem.writeFile(
    uri,
    '<div hidden>\n  <a href="/">home</a>\n</div>',
  )
  await Main.openUri(uri)
  const hover = Locator('.EditorHover')

  // act
  await Editor.setCursor(0, 2)
  await Command.execute('Editor.showHover', { columnIndex: 2, rowIndex: 0 })

  // assert
  await expect(hover).toBeVisible()
  await expect(hover).toContainText('The div element has no special meaning')
  await expect(hover).toContainText('MDN Reference')

  // act
  await Editor.setCursor(0, 7)
  await Command.execute('Editor.showHover', { columnIndex: 7, rowIndex: 0 })

  // assert
  await expect(hover).toContainText('Boolean attribute')
}
