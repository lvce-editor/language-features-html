/* eslint-disable unicorn/no-top-level-side-effects */
import {
  activate as activateExtensionApi,
  registerClosingTagProvider,
  registerCommentProvider,
  registerCommand,
  registerCompletionProvider,
  registerDefinitionProvider,
  registerDocumentSymbolProvider,
  registerFormattingProvider,
  registerHoverProvider,
  registerTabCompletionProvider,
} from '@lvce-editor/api'
import * as ClosingTagProvider from './parts/ExtensionHostClosingTagProviderHtml/ExtensionHostClosingTagProviderHtml.js'
import * as CompletionProvider from './parts/ExtensionHostCompletionProviderHtml/ExtensionHostCompletionProviderHtml.js'
import * as CommentProvider from './parts/ExtensionHostCommentProviderHtml/ExtensionHostCommentProviderHtml.js'
import * as DocumentSymbolProvider from './parts/ExtensionHostDocumentSymbolProviderHtml/ExtensionHostDocumentSymbolProviderHtml.js'
import * as FormattingProvider from './parts/ExtensionHostFormattingProviderHtml/ExtensionHostFormattingProviderHtml.js'
import * as HoverProvider from './parts/ExtensionHostHoverProviderHtml/ExtensionHostHoverProviderHtml.js'
import * as DefinitionProvider from './parts/ExtensionHostDefinitionProviderHtml/ExtensionHostDefinitionProviderHtml.js'
import * as ExtensionHostCommandWrapTag from './parts/ExtensionHostCommandWrapTag/ExtensionHostCommandWrapTag.js'
import * as TabCompletionProvider from './parts/ExtensionHostTabCompletionHtml/ExtensionHostTabCompletionHtml.js'

let isActivated = false

export const activate = async () => {
  if (isActivated) {
    return
  }
  isActivated = true
  await activateExtensionApi()
  registerCompletionProvider({
    ...CompletionProvider,
    id: 'html.provideCompletions.html',
  })
  registerTabCompletionProvider({
    ...TabCompletionProvider,
    id: 'html.provideTabCompletion.html',
  })
  registerDefinitionProvider({
    ...DefinitionProvider,
    id: 'html.provideDefinition.html',
  })
  registerDocumentSymbolProvider({
    ...DocumentSymbolProvider,
    id: 'html.provideDocumentSymbols.html',
  })
  registerFormattingProvider({
    ...FormattingProvider,
    id: 'html.format.html',
  })
  registerHoverProvider({
    ...HoverProvider,
    id: 'html.provideHover.html',
  })
  registerCommentProvider({
    ...CommentProvider,
    id: 'html.provideComment.html',
  })
  registerClosingTagProvider({
    ...ClosingTagProvider,
    id: 'html.provideClosingTag.html',
  })
  registerCommand(ExtensionHostCommandWrapTag)
}

await activate()
