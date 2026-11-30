import Context from './reg-context.mjs'
import { uploadSpreadsheet } from '../../lib/excelreaderwasm/uploadSpreadsheet.js';


const uploadApiExecuteUrl = 'reg/execute'
const uploadInitFuncName = 'uploadRegInit'
const uploadChunkFuncName = 'uploadRegChunk'
const verifyChunkFuncName = 'verifyRegChunk'
const finalizeFuncName = 'finalizeRegUpload'


export async function uploadData(self, documentId, uploadUi) {
	const { dataFile, progress, progressMessage, button, validHeader, mappingHeader, headerRownum, errorMessage } = uploadUi
	const file = dataFile.files[0];
	if (!file) return;

	console.log(`uploading ${documentId}`)
	progressMessage.innerHTML = 'uploading file'

	// tampilkan progress bar
	progress.classList.remove('hidden')

	const rowChunk = 10
	const jobId = Date.now()
	const clientId = `${Context.notifierId}-${jobId}`
	const notifierSocket = Context.notifierSocket
	const ws = new WebSocket(`${notifierSocket}/?clientId=${clientId}`)

	return new Promise((resolve, reject) => {
		ws.onmessage = (event) => {
			const data = JSON.parse(event.data);

			if (data.status === 'done') {
				console.log('DONE.')
				progressMessage.innerHTML = 'done.'
				ws.close();
				resolve()
			} else if (data.status == 'message') {
				progressMessage.innerHTML = data.info.message ?? ''
			} else if (data.status == 'error') {
				ws.close();
				console.error(event.data)

				try {
					if (typeof event.data === 'string') {
						const data = JSON.parse(event.data)
						reject(new Error(data.info.message))
					} else {
						reject(new Error('Worker error'))
					}
				} catch (err) {
					console.error(err)
					reject(new Error('Worker error'))
				}


			} else if (data.status === 'timeout') {
				ws.close();
				reject(new Error('Worker timeout'))

			}
		};

		// ada error di server
		ws.onerror = (err) => {
			ws.close();
			reject(err)
		};


		// upload
		uploadSpreadsheet(file, validHeader, mappingHeader, rowChunk, {
			uploadId: documentId,
			headerRownum: headerRownum,

			onInit: async (uploadId) => {
				const url = uploadApiExecuteUrl
				await Module.apiCall(url, {
					fnName: uploadInitFuncName,
					uploadId: uploadId,
					clientId: clientId
				})
			},

			onUploading: async (chunk, meta) => {
				const url = uploadApiExecuteUrl
				await Module.apiCall(url, {
					fnName: uploadChunkFuncName,
					meta: meta,
					chunk: chunk,
					clientId: clientId
				})
			},

			verifyServer: async (finalSummary) => {
				const url = uploadApiExecuteUrl
				await Module.apiCall(url, {
					fnName: verifyChunkFuncName,
					id: finalSummary.uploadId,
					clientId: clientId,
					totalRows: finalSummary.totalRows,
				})
				return {
					isComplete: true,
					message: ''
				}
			},


			onProgress: (meta) => {
				const { progressPercent } = meta
				progress.value = progressPercent
			},

			onCompleted: async (finalSummary) => {
				const url = uploadApiExecuteUrl
				await Module.apiCall(url, {
					fnName: finalizeFuncName,
					id: finalSummary.uploadId,
					clientId: clientId
				})
			},

			onError: (err) => {
				console.error(err)
				$fgta5.MessageBox.error(err.message)
			}
		})

	})




}




