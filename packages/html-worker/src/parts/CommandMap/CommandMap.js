import * as ClosingTag from '../ClosingTag/ClosingTag.js'
import * as Completion from '../Completion/Completions.js'
import * as Definition from '../Definition/Definition.js'
import * as DocumentSymbols from '../DocumentSymbols/DocumentSymbols.js'
import * as ExtensionHostCommandWrapTag from '../ExtensionHost/ExtensionHostCommandWrapTag.js'
import * as Format from '../Format/Format.js'
import * as Hover from '../Hover/Hover.js'
import * as HtmlWorkerCommandType from '../HtmlWorkerCommandType/HtmlWorkerCommandType.js'
import * as TabCompletion from '../TabCompletion/TabCompletion.js'

export const commandMap = {
  [HtmlWorkerCommandType.GetTabCompletion]: TabCompletion.htmlTabCompletion,
  [HtmlWorkerCommandType.GetCompletion]: Completion.htmlCompletion,
  [HtmlWorkerCommandType.GetStylesheetPathCompletionContext]: Completion.getStylesheetPathCompletionContext,
  [HtmlWorkerCommandType.GetClosingTag]: ClosingTag.getClosingTag,
  [HtmlWorkerCommandType.GetDefinition]: Definition.htmlDefinition,
  [HtmlWorkerCommandType.GetDocumentSymbols]: DocumentSymbols.getDocumentSymbols,
  [HtmlWorkerCommandType.GetHover]: Hover.getHover,
  [HtmlWorkerCommandType.Format]: Format.format,
  [HtmlWorkerCommandType.WrapTag]: ExtensionHostCommandWrapTag.execute,
}
