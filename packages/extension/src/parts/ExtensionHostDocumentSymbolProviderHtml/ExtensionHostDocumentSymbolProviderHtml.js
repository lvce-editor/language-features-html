import * as HtmlWorker from '../HtmlWorker/HtmlWorker.js'
import * as HtmlWorkerCommandType from '../HtmlWorkerCommandType/HtmlWorkerCommandType.js'

export const languageId = 'html'

export const provideDocumentSymbols = async (textDocument) => {
  const rpc = await HtmlWorker.getInstance()
  return rpc.invoke(HtmlWorkerCommandType.GetDocumentSymbols, textDocument.text)
}
