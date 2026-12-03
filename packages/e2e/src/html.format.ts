import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'html.format'

export const test: Test = async ({ Command, Editor, FileSystem, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/test.html`
  await FileSystem.writeFile(
    uri,
    '<div><p>hello</p><ul><li>a</li></ul></div><style>a{color:red}</style>',
  )
  await Main.openUri(uri)

  // act
  await Editor.format()

  // assert
  await Editor.shouldHaveText(`<div>
  <p>hello</p>
  <ul>
    <li>a</li>
  </ul>
</div>
<style>
  a {
    color: red
  }
</style>`)

  // act
  await Command.execute('Editor.undo')

  // assert
  await Editor.shouldHaveText(
    '<div><p>hello</p><ul><li>a</li></ul></div><style>a{color:red}</style>',
  )
}
