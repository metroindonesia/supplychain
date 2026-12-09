
import { Worker } from 'worker_threads';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Mengirim notifikasi status proses ke client melalui notifier server.
 *
 * @param {string} notifierServer - URL base notifier server (http/https).
 * @param {string|number} clientId - ID client tujuan notifikasi.
 * @param {string} status - Status proses (mis. 'message', 'done', 'error', 'timeout').
 * @param {object} [info] - Informasi tambahan terkait status.
 * @returns {Promise<Response>} Response dari notifier server.
 */
export async function notifyClient(notifierServer, clientId, status, info) {
	try {
		if (typeof notifierServer !== 'string' || notifierServer.trim() === '') {
			throw new Error('notifierServer tidak valid');
		}
		if (clientId == null || typeof status !== 'string' || status.trim() === '') {
			throw new Error('clientId atau status tidak valid');
		}

		// Validasi URL untuk mencegah SSRF ke protokol tidak aman
		const parsedUrl = new URL(notifierServer);
		if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
			throw new Error('Protokol notifierServer harus http atau https');
		}

		const targetUrl = new URL('/notify', parsedUrl).toString();
		const data = { clientId, status, info };

		const response = await fetch(targetUrl, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(data),
			signal: AbortSignal.timeout(5000)
		});

		if (!response.ok) {
			const httpErrorStatus = response.status;
			const httpErrorStatusText = response.statusText;
			const err = new Error(`Gagal mengirim notifikasi: ${httpErrorStatus} ${httpErrorStatusText}`);
			err.code = httpErrorStatus;
			throw err;
		}

		return response;
	} catch (error) {
		throw error;
	}
}



/**
 * Menjalankan worker thread secara terpisah (detached) dengan batas waktu eksekusi dan pelaporan status ke client.
 *
 * @param {string} notifierServer - URL server notifikasi.
 * @param {string} workerPath - Path menuju file script worker.
 * @param {string|number} clientId - ID client tujuan notifikasi.
 * @param {object} [options] - Data konfigurasi yang diteruskan ke worker melalui `workerData`.
 * @returns {Worker} Instance Worker yang sedang berjalan.
 */
export function runDetachedWorker(notifierServer, workerPath, clientId, options) {
	try {
		const timeout = 2 * 60 * 1000; // timeout setelah 2 menit eksekusi

		if (clientId == null || notifierServer == null) {
			throw new Error('clientId / notifierServer belum didefinisikan di parameter runDetachedWorker');
		}

		if (typeof workerPath !== 'string' || workerPath.trim() === '') {
			throw new Error('workerPath tidak valid');
		}

		// Validasi path worker agar tetap berada di dalam direktori kerja aplikasi dan berformat script JS
		const allowedBaseDir = path.resolve(process.cwd());
		const resolvedWorkerPath = path.resolve(workerPath);
		if (!resolvedWorkerPath.startsWith(allowedBaseDir + path.sep)) {
			throw new Error('Akses workerPath di luar direktori yang diizinkan');
		}

		const ext = path.extname(resolvedWorkerPath).toLowerCase();
		if (!['.js', '.mjs', '.cjs'].includes(ext)) {
			throw new Error('Ekstensi file worker tidak diizinkan');
		}

		if (!fs.existsSync(resolvedWorkerPath) || !fs.statSync(resolvedWorkerPath).isFile()) {
			console.log(`Worker ${resolvedWorkerPath} file tidak ditemukan`)
			throw new Error('Worker file tidak ditemukan');
		}

		const worker = new Worker(resolvedWorkerPath, {
			workerData: options
		});

		let isFinished = false;

		// handle timeout, sesuai dengan waktu yang di set
		const timeoutId = setTimeout(() => {
			if (isFinished) return;
			isFinished = true;
			console.warn('Worker timeout, terminating...');
			notifyClient(notifierServer, clientId, 'timeout');
			worker.terminate();
		}, timeout);

		worker.on('message', (info) => {
			console.log('Worker message:', 'message', info);
			if (info?.done === true) {
				isFinished = true;
				clearTimeout(timeoutId);
				notifyClient(notifierServer, clientId, 'done', info);
			} else {
				notifyClient(notifierServer, clientId, 'message', info);
			}
		});

		// handle error yang terjadi di worker
		worker.on('error', (err) => {
			if (isFinished) return;
			isFinished = true;
			clearTimeout(timeoutId);
			console.error('Worker error:', err);
			notifyClient(notifierServer, clientId, 'error', { message: 'Terjadi kesalahan pada proses worker' });
			worker.terminate();
		});

		// worker selesai
		worker.on('exit', (code) => {
			clearTimeout(timeoutId);
			if (!isFinished) {
				isFinished = true;
				notifyClient(notifierServer, clientId, 'done', {});
			}
			console.log(`Worker exited with code ${code}`);
		});

		return worker;
	} catch (error) {
		throw error;
	}
}