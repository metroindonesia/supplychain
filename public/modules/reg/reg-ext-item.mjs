import Context from './reg-context.mjs'
import * as pageHelper from '/public/lib/fgta5app/pagehelper.mjs'
import { uploadData } from './reg-ext-item-upload.mjs'



const regTypeElId = 'regHeaderEdit-obj_regtype_id'

const regPrimarykeyElId = 'regHeaderEdit-obj_reg_id'
const regItemListFootId = 'regItemList-foot'
const tplUploadPanelId = 'tpl-upload-panel'
const uploadProgressId = 'upload-progress'
const uploadButtonId = 'upload-button'
const uploadDataFileId = 'upload-data-file'
const uploadErrorMessageId = 'upload-error-message'
const progressMessageId = 'upload-progress-message'
const uploadPanelId = 'upload-panel'




const uploadUi = {}


export function init_item(self, args) {

	// tambahkan panel upload di bawah grid detil
	setupUploadPanel(self)
}

export function headerFormLocked(self) {
	const uploadPanel = document.getElementById(uploadPanelId)
	uploadPanel?.classList.add('hidden')
}

export function headerFormUnlocked(self) {
	const uploadPanel = document.getElementById(uploadPanelId)
	uploadPanel?.classList.remove('hidden')
}



/**
 * Menginisialisasi panel unggah (upload) di bawah daftar item registrasi.
 * Menyalin elemen dari template panel upload, menyiapkan referensi komponen UI
 * (progress bar, tombol upload, input file, dan pesan error), serta memasang
 * event listener untuk perubahan file dan klik tombol upload.
 *
 * @param {object} self - Konteks instance modul halaman saat ini.
 * @returns {void}
 */
function setupUploadPanel(self) {
	const target = document.getElementById(regItemListFootId)
	const tpl = document.getElementById(tplUploadPanelId)
	if (tpl != null) {
		const clone = tpl.content.cloneNode(true); // salin isi template
		const divUpload = clone.querySelector('div')
		divUpload.id = uploadPanelId
		divUpload.classList.add('hidden')
		target.appendChild(divUpload)

		if (uploadUi.progress == null) {
			uploadUi.progress = document.getElementById(uploadProgressId)
			uploadUi.progress.min = 0
			uploadUi.progress.max = 100
			uploadUi.progress.value = 0
			uploadUi.progress.classList.add('hidden')
		}

		if (uploadUi.button == null) {
			uploadUi.button = document.getElementById(uploadButtonId)
		}

		if (uploadUi.dataFile == null) {
			uploadUi.dataFile = document.getElementById(uploadDataFileId)
		}

		if (uploadUi.progressMessage == null) {
			uploadUi.progressMessage = document.getElementById(progressMessageId)
		}

		if (uploadUi.errorMessage == null) {
			uploadUi.errorMessage = document.getElementById(uploadErrorMessageId)
			uploadUi.errorMessage.classList.add('hidden')
		}

		uploadUi.dataFile.addEventListener('change', (evt) => {
			uploadUi.errorMessage.classList.add('hidden')
			uploadUi.errorMessage.innerHTML = ''
			uploadUi.progress.value = 0
			if (uploadUi.dataFile.files && uploadUi.dataFile.files.length > 0) {
				uploadUi.button.classList.remove('hidden')
			} else {
				uploadUi.button.classList.add('hidden')
			}
		})

		uploadUi.button.addEventListener('click', (evt) => {
			uploadButton_click(self)
		})
	} else {
		console.error(`element '${tplUploadPanelId}' tidak ditemukan`)
	}

}

async function uploadButton_click(self) {
	try {
		const frm = self.Modules.regHeaderEdit.getForm(self)
		const obj = frm.Inputs[regPrimarykeyElId]
		const id = obj.value

		uploadUi.progressMessage.classList.remove('hidden')
		uploadUi.progressMessage.innerHTML = ''
		uploadUi.errorMessage.classList.add('hidden')
		uploadUi.errorMessage.innerHTML = ''
		uploadUi.button.disabled = true


		// ambil data regtype
		console.log('getting regtype data')
		uploadUi.progressMessage.innerHTML = 'getting register type'
		const regtype_id = frm.Inputs[regTypeElId]?.value
		const regtype = await Module.apiCall(`/regtype/header-open`, { id:regtype_id })
		
		// setup header file spreadsheet
		uploadUi.validHeader = regtype.header_valid
		uploadUi.mappingHeader = regtype.header_mapping
		uploadUi.headerRownum = regtype.header_atrow


		// do upload data
		await uploadData(self, id, uploadUi)

		uploadUi.button.classList.add('hidden')
		uploadUi.dataFile.value = null

		// refresh grid detil
		const itemListModule = self.Modules.regItemList
		await itemListModule.openList(self, {
			moduleHeaderEdit: self.Modules.regHeaderEdit
		})


		$fgta5.MessageBox.info('Upload data register selesai.')

	} catch (err) {
		console.error(err)
		$fgta5.MessageBox.error(err.message)
		uploadUi.errorMessage.classList.remove('hidden')
		uploadUi.errorMessage.innerHTML = `
			<div><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0; margin-right: 4px;">
			<circle cx="12" cy="12" r="10"></circle>
			<line x1="12" y1="8" x2="12" y2="12"></line>
			<line x1="12" y1="16" x2="12.01" y2="16"></line>
			</svg></div>
			<div>${err.message}</div>`
	} finally {
		uploadUi.progressMessage.classList.add('hidden')
		uploadUi.progress.classList.add('hidden')
		uploadUi.progress.value = 0
		uploadUi.button.disabled = false
	}
}