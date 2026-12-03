import * as HtmlWorker from '../HtmlWorker/HtmlWorker.js'
import * as HtmlWorkerCommandType from '../HtmlWorkerCommandType/HtmlWorkerCommandType.js'

export const languageId = 'html'

export const provideHover = async (textDocument, offset) => {
  const rpc = await HtmlWorker.getInstance()
  return rpc.invoke(HtmlWorkerCommandType.GetHover, textDocument.text, offset)
}
