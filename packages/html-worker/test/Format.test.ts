import { expect, test } from '@jest/globals'
import { format } from '../src/parts/Format/Format.js'
import { getIndentation } from '../src/parts/GetIndentation/GetIndentation.js'

const applyEdits = (
  text: string,
  edits: readonly {
    startOffset: number
    endOffset: number
    inserted: string
  }[],
) => {
  let result = text
  for (const edit of [...edits].reverse()) {
    result =
      result.slice(0, edit.startOffset) +
      edit.inserted +
      result.slice(edit.endOffset)
  }
  return result
}

const formatText = async (text: string) => applyEdits(text, await format(text))

test('formats nested elements', async () => {
  expect(await formatText('<div><p>a</p><ul><li>b</li></ul></div>')).toBe(`<div>
  <p>a</p>
  <ul>
    <li>b</li>
  </ul>
</div>`)
})

test('formatted document produces no edits', async () => {
  expect(await format('<div>\n  <p>a</p>\n</div>\n')).toEqual([])
})

test('edit only covers the changed part', async () => {
  const edits = await format('<p>a</p>\n<div><ul><li>b</li></ul></div>')
  expect(edits).toHaveLength(1)
  expect(edits[0].startOffset).toBeGreaterThan(0)
})

test('uses the indentation of the document', async () => {
  expect(await formatText('<div>\n    <p>a</p><ul><li>b</li></ul>\n</div>'))
    .toBe(`<div>
    <p>a</p>
    <ul>
        <li>b</li>
    </ul>
</div>`)
  expect(await formatText('<div>\n\t<p>a</p><ul><li>b</li></ul>\n</div>')).toBe(
    '<div>\n\t<p>a</p>\n\t<ul>\n\t\t<li>b</li>\n\t</ul>\n</div>',
  )
})

test('formats embedded css and javascript', async () => {
  expect(
    await formatText('<style>a{color:red}</style><script>if(a){b()}</script>'),
  ).toBe(`<style>
  a {
    color: red
  }
</style>
<script>
  if (a) {
    b()
  }
</script>`)
})

test('keeps pre content unformatted', async () => {
  const text = '<pre>\n  a   b\n</pre>'
  expect(await formatText(text)).toBe(text)
})

test('getIndentation', () => {
  expect(getIndentation('<div></div>')).toEqual({
    indentWithTabs: false,
    indentSize: 2,
  })
  expect(getIndentation('<div>\n    <p></p>\n</div>')).toEqual({
    indentWithTabs: false,
    indentSize: 4,
  })
  expect(getIndentation('<div>\n\t<p></p>\n</div>')).toEqual({
    indentWithTabs: true,
    indentSize: 1,
  })
})
