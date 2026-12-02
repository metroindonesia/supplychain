import { Worker } from 'worker_threads';
import * as path from 'path'
import * as fs from 'fs'
import context from '@agung_dhewe/webapps/src/context.js'




export async function headerCreating(self, tx, data, seqdata, args) {
	data.reg_doc = seqdata.doc;
}

export async function commit(self, db, body, reg_log) {
	return {
		_iscommit: true,
		_commitby: 0,
		_commitdate: '',
		message: ''
	}
}

export async function uncommit(self, db, body, reg_log) {
	return {
		_iscommit: false,
		version: 1,
		message: ''
	}
}


export async function generate(self, db, body, reg_log) {
	return {
		_isgenerated: true,
		_commitby: 0,
		_commitdate: '',
		message: ''
	}
}



export async function uploadRegInit(self, db, body, reg_log) {
	const { uploadId } = body

	if (uploadId == null) {
		throw new Error('Upload id cannot be null')
	}

	// hapus dulu data di temp.regupload
	const reg_id = uploadId
	const sql = 'delete from temp.regupload where reg_id=$[reg_id]'
	await db.none(sql, { reg_id })

	return true
}


/**
 * Menyimpan potongan (chunk) data hasil unggah registrasi ke tabel sementara temp.regupload secara bulk.
 *
 * @param {object} self - Konteks instance API saat ini.
 * @param {object} db - Instance koneksi database pg-promise.
 * @param {object} body - Payload request berisi `chunk` dan `meta` (`uploadId`, `startRow`).
 * @param {object} reg_log - Logger registrasi.
 * @returns {Promise<boolean>} Mengembalikan true jika berhasil.
 */
export async function uploadRegChunk(self, db, body, reg_log) {
	try {
		const user_id = self.req.session.user.userId;
		const { chunk, meta } = body
		const { uploadId, startRow } = meta

		// Jika chunk kosong, langsung hentikan agar tidak error saat generate query
		if (!chunk || chunk.length === 0) {
			return true;
		}

		const pgp = db.$config.pgp;

		const mappedRows = chunk.map((row, idx) => {
			const {
				regitem_line,
				regitem_product,
				regitem_variance,
				regitem_option,
				regitem_barcode,
				regitem_name,
				regitem_origroup,
				regitem_oricategory,
				regitem_pricefob,
				regitem_curr,
				regitem_pricesell,
				regitem_qty,
				...dynamicData // Otomatis menangkap color, hscode, webdescr, dan kolom dinamis lainnya
			} = row;

			return {
				reg_id: uploadId,
				regitem_line,
				regitem_product,
				regitem_variance: regitem_variance ?? '',
				regitem_option: regitem_option ?? '',
				regitem_barcode,
				regitem_name,
				regitem_origroup,
				regitem_oricategory,
				regitem_pricefob,
				regitem_curr,
				regitem_pricesell,
				regitem_qty,
				row_index: startRow + idx, // jika tetap butuh row_index
				regitem_data: dynamicData
			};
		});

		const csRegItem = new pgp.helpers.ColumnSet([
			{ name: 'reg_id', def: null },
			{ name: 'row_index', def: 0 },
			{ name: 'regitem_line', def: null },
			{ name: 'regitem_product', def: null },
			{ name: 'regitem_variance', def: '' },
			{ name: 'regitem_option', def: '' },
			{ name: 'regitem_barcode', def: null },
			{ name: 'regitem_name', def: null },
			{ name: 'regitem_origroup', def: null },
			{ name: 'regitem_oricategory', def: null },
			{ name: 'regitem_pricefob', def: 0 },
			{ name: 'regitem_curr', def: 'IDR' },
			{ name: 'regitem_pricesell', def: 0 },
			{ name: 'regitem_qty', def: 0 },
			{ name: 'regitem_data', mod: ':json' }
		], { table: { schema: 'temp', table: 'regupload' } });

		const query = pgp.helpers.insert(mappedRows, csRegItem);
		await db.none(query);

		return true;
	} catch (error) {
		throw error;
	}
}


export async function verifyRegChunk(self, db, body, reg_log) {
	const { id, totalRows } = body

	try {

		const sql = 'select count(reg_id) as rowcount from temp.regupload where reg_id=${reg_id}'
		const res = await db.one(sql, { reg_id: id })
		const { rowcount } = res
		if (rowcount != totalRows) {
			throw new Error(`
				jumlah baris terupload (${rowcount}) 
				tidak sama dengan data asli (${totalRows}). 
				kemungkinan ada corrupt data. proses dibatalkan
			`)
		}

	} catch (err) {
		throw err
	}

}


export async function finalizeRegUpload(self, db, body, jurnal_log) {
	const req = self.req;
	const { id, clientId } = body
	const user_id = req.session.user.userId
	const user_name = req.session.user.userFullname
	const ipaddress = req.ip

	// jalankan background worker untuk copy data dari temp jurnalupload ke jurnaldetil
	try {
		const notifierServer = req.app.locals.appConfig.notifierServer
		runDetachedWorker(notifierServer, clientId, {
			user_id: user_id,
			user_name: user_name,
			ipaddress: ipaddress,
			id: id
		})

	} catch (err) {
		throw err
	}
}


async function notifyClient(notifierServer, clientId, status, info) {
	try {

		const data = { clientId, status, info }
		const url = `${notifierServer}/notify`
		const response = await fetch(url, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(data)
		});

		if (!response.ok) {
			const httpErrorStatus = response.status
			const httpErrorStatustext = response.statusText
			const err = new Error(`${httpErrorStatus} ${httpErrorStatustext}: ${options.method} ${url}`)
			err.code = httpErrorStatus
			throw err
		}

		return response
	} catch (err) {
		throw err
	}

}



export const runDetachedWorker = (notifierServer, clientId, options) => {
	const timeout = 2 * 60 * 1000  // timeout setelah n detik ekskusi

	// cek dulu apakah valid
	try {
		if (clientId == null || notifierServer == null) {
			throw new Error('clientId / notifierServer belum didefinisikan di parameter runDetachedWorker')
		}
	} catch (err) {
		throw err
	}

	// siapkan worker untuk memproses report
	const workerPath = path.join(context.getRootDirectory(), 'src', 'workers', 'regUpload.worker.js')
	if (!fs.existsSync(workerPath)) {
		throw new Error(`Worker file tidak ditemukan: ${workerPath}`)
	}

	const worker = new Worker(workerPath, {
		workerData: options
	});


	// handle timeout, sesuai dengan waktu yang di set
	const timeoutId = setTimeout(() => {
		console.warn('Worker timeout, terminating...');
		notifyClient(notifierServer, clientId, 'timeout')     // nofify ke clent, kalau timeout
		worker.terminate();
	}, timeout);



	worker.on('message', (info) => {
		clearTimeout(timeoutId);
		console.log('Worker message:', 'message', info);
		if (info.done === true) {
			notifyClient(notifierServer, clientId, 'done', info)     // nofify message ke clent
		} else {
			notifyClient(notifierServer, clientId, 'message', info)     // nofify message ke clent
		}
	});


	// handle error yang terjadi di worker
	worker.on('error', (err) => {
		clearTimeout(timeoutId);
		console.error('Worker error:', err);
		notifyClient(notifierServer, clientId, 'error', { message: err.message })     // nofify error ke clent
		worker.terminate();
	});

	// worker selesi	
	worker.on('exit', (code) => {
		clearTimeout(timeoutId);
		notifyClient(notifierServer, clientId, 'done', {})
		console.log(`Worker exited with code ${code}`);
	});


}