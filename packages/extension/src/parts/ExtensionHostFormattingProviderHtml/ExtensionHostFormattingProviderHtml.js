import * as HtmlWorker from '../HtmlWorker/HtmlWorker.js'
import * as HtmlWorkerCommandType from '../HtmlWorkerCommandType/HtmlWorkerCommandType.js'

export const languageId = 'html'

export const format = async (textDocument) => {
  const rpc = await HtmlWorker.getInstance()
  return rpc.invoke(HtmlWorkerCommandType.Format, textDocument.text)
}
