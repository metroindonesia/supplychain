import Context from './reg-context.mjs'
import * as ExtHeader from './reg-ext-header.mjs'
import * as ExtItem from './reg-ext-item.mjs'


export const extenderHeader = ExtHeader
export const extenderItem = ExtItem



export async function init(self, args) {
	console.log('initializing regExtender ...')

	// referensikan extender ke self
	self.Modules.extenderHeader = extenderHeader
	self.Modules.extenderItem = extenderItem

	await Promise.all([
		ExtHeader.init_header(self, args),
		ExtItem.init_item(self, args)
	])

	// const variance = Context.variance
	// if (variance == 'posting') {
	// 	document.title = 'Jurnal Posting'
	// 	Context.app.setTitle(document.title)
	// } else if (variance == 'unposting') {
	// 	document.title = 'Jurnal UnPosting'
	// 	Context.app.setTitle(document.title)
	// }	
}

