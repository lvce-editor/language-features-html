import { expect, test } from '@jest/globals'
import { getHover } from '../src/parts/Hover/Hover.js'

const hoverAt = (text: string, marker: string, delta = 1) => {
  return getHover(text, text.indexOf(marker) + delta)
}

test('hover on start tag name', async () => {
  const hover = await hoverAt('<div></div>', 'div')
  expect(hover).toEqual({
    documentation: expect.stringContaining(
      'The div element has no special meaning',
    ),
    documentationFormat: 'markdown',
  })
  expect(hover?.documentation).toContain(
    '[MDN Reference](https://developer.mozilla.org/docs/Web/HTML/Reference/Elements/div)',
  )
})

test('hover on end tag name', async () => {
  const hover = await hoverAt('<div></div>', '/div', 2)
  expect(hover?.documentation).toContain('The div element')
})

test('hover on tag name is case insensitive', async () => {
  const hover = await hoverAt('<DIV></DIV>', 'DIV')
  expect(hover?.documentation).toContain('The div element')
})

test('hover on global attribute', async () => {
  const hover = await hoverAt('<p hidden></p>', 'hidden')
  expect(hover?.documentation).toContain('Global_attributes/hidden')
})

test('hover on element specific attribute', async () => {
  const hover = await hoverAt('<a href="x.html"></a>', 'href')
  expect(hover?.documentation).toContain('URL')
})

test('hover on attribute value with description', async () => {
  const hover = await hoverAt(`<form method="post"></form>`, 'post')
  expect(hover?.documentation).toBeTruthy()
})

test('no hover in text content', async () => {
  expect(await hoverAt('<p>hello</p>', 'hello')).toBeUndefined()
})

test('no hover for unknown tags', async () => {
  expect(
    await hoverAt('<my-element></my-element>', 'my-element'),
  ).toBeUndefined()
})

test('no hover outside of elements', async () => {
  expect(await getHover('hello', 1)).toBeUndefined()
})
