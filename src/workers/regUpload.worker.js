import { workerData, parentPort } from 'worker_threads';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '@agung_dhewe/webapps/src/db.js'
import { createSequencerLine } from '@agung_dhewe/webapps/src/sequencerline.js'

const fileName = path.basename(fileURLToPath(import.meta.url));
const { user_id, user_name, ipaddress, id } = workerData;



/*
	untuk proses upload perlu temporary table

	CREATE UNLOGGED TABLE "temp".regupload (
		reg_id int8, 
		row_index int4,
		regitem_id int8,
		regitem_line int4,
		regitem_product text,
		regitem_variance text,
		regitem_option text,
		regitem_barcode text,
		regitem_name text,
		regitem_origroup text,
		regitem_oricategory text,
		regitem_pricefob decimal(18,2), 
		regitem_curr text,
		regitem_pricesell decimal(18,2),
		regitem_qty decimal(9,2),
		regitem_data json,
		CONSTRAINT pk_regupload PRIMARY KEY (reg_id, row_index)
	);

*/	


async function main(db, id) {
	try {

		// cek dulu datanya apabila perlu
		// ... rutin cek data


		// ambil data reg_id, row_index dari "temp".regupload 
		const sqlGetTemp = 'select reg_id, row_index, regitem_id from "temp".regupload where reg_id=$[id]::int8 order by row_index'
		const regDataRows = await db.any(sqlGetTemp, { id })
		const rowsCount = regDataRows.length

		// jika tidak ada data di temporary table, batalkan proses
		if (rowsCount == 0) {
			parentPort.postMessage({message: 'tidak ada data untuk diproses'})
			parentPort.postMessage({done: true })
			return
		}


		// reserve counter sequencer sejumlah baris dari hasil regDataRows
		parentPort.postMessage({message: 'reserving counter'})
		const sequencer = createSequencerLine(db, {})
		const args = { section: 'item', doc_id: 'REG'}
		const seqdata = await sequencer.increment(args.prefix, rowsCount)
		const endLineCode = Number(seqdata.id)
		const startLineCode = endLineCode - rowsCount + 1		
	

		// buat query untuk update field regitem_id di semua regDataRows, mulai dari startLineCode
		parentPort.postMessage({message: 'creating temporary data'})
		const updateData = regDataRows.map((row, index) => ({
			reg_id: row.reg_id,
			row_index: row.row_index,
			regitem_id: startLineCode + index
		}))

		const pgp = db.$config.pgp;
		const cs = new pgp.helpers.ColumnSet([
			{ name: 'reg_id', cnd: true, cast: 'int8' },
			{ name: 'row_index', cnd: true, cast: 'int4' },
			{ name: 'regitem_id', cast: 'int8' }
		], { table: { table: 'regupload', schema: 'temp' } })

		const sqlUpdate = pgp.helpers.update(updateData, cs) + ' WHERE v.reg_id = t.reg_id AND v.row_index = t.row_index'
		await db.none(sqlUpdate)

		


		// hapus dulu data item
		parentPort.postMessage({message: 'hapus existing register item'})
		const sqlDelItem = 'delete from "public".regitem where reg_id = $[reg_id]::int8'
		await db.none(sqlDelItem, {reg_id: id})


		// copy data dari temporary ke table temp.regitem
		parentPort.postMessage({message: 'saving data to item register'})
		const sqlCopy = `
			insert into public.regitem 
			(
				reg_id, regitem_id, regitem_product, regitem_variance, regitem_option,
				regitem_barcode, regitem_name, regitem_origroup, regitem_oricategory, regitem_curr,
				regitem_line, regitem_pricefob, regitem_pricesell, regitem_qty, regitem_data,
				_createby
			)
			select 
				A.reg_id, A.regitem_id, A.regitem_product, A.regitem_variance, A.regitem_option,
				A.regitem_barcode, A.regitem_name, A.regitem_origroup, A.regitem_oricategory, A.regitem_curr,
				coalesce(A.regitem_line, 0) as regitem_line,
				coalesce(A.regitem_pricefob,  0) as regitem_pricefob, 
				coalesce(A.regitem_pricesell, 0) as regitem_pricesell, 
				coalesce(A.regitem_qty, 0) as regitem_qty, 
				A.regitem_data, B._createby
			from temp.regupload A inner join public.reg B on B.reg_id=A.reg_id
			where A.reg_id = $[reg_id]::int8
			order by A.regitem_line
		`
		await db.none(sqlCopy, {reg_id: id})


		// informasikan ke main thread bahwa proses sudah selesai
		parentPort.postMessage({ done: true })
	} catch (err) {
		err.message = `Error pada Upload Worker (${fileName}): ${err.message}`
		throw err
	}
}




// Jalankan program utama
main(db, id)
