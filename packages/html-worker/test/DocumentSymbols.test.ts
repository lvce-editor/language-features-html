import { expect, test } from '@jest/globals'
import { getDocumentSymbols } from '../src/parts/DocumentSymbols/DocumentSymbols.js'

test('nested symbols with id and classes', () => {
  expect(
    getDocumentSymbols('<body><div id="app" class=" a  b ">x</div></body>'),
  ).toEqual([
    {
      children: [
        {
          children: [],
          endOffset: 42,
          kind: 8,
          name: 'div#app.a.b',
          selectionEndOffset: 10,
          selectionStartOffset: 7,
          startOffset: 6,
        },
      ],
      endOffset: 49,
      kind: 8,
      name: 'body',
      selectionEndOffset: 5,
      selectionStartOffset: 1,
      startOffset: 0,
    },
  ])
})

test('empty document', () => {
  expect(getDocumentSymbols('')).toEqual([])
})
