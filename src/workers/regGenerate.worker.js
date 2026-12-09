import { workerData, parentPort } from 'worker_threads';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '@agung_dhewe/webapps/src/db.js'
import { createSequencerLine } from '@agung_dhewe/webapps/src/sequencerline.js'

const fileName = path.basename(fileURLToPath(import.meta.url));
const { user_id, user_name, ipaddress, id } = workerData;

async function main(db, id) {
	try {


		// informasikan ke main thread bahwa proses sudah selesai
		parentPort.postMessage({ done: true })
	} catch (err) {
		err.message = `Error pada Upload Worker (${fileName}): ${err.message}`
		throw err
	}
}



// Jalankan program utama
main(db, id)
