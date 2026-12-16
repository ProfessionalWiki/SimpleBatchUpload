'use strict';

/**
 * The License field's menu, from the licenses MediaWiki:Licenses lists, and the
 * way between its values and the license the batch holds.
 *
 * @param {Object[]} licenses From licenses.json: each with a label and a depth,
 *  and a license with its wikitext
 * @param {string} noneLabel
 * @return {Object}
 */
function createLicenseMenu( licenses, noneLabel ) {
	// None comes first. A value is a place in this list, since Codex needs every
	// value to differ and two lines can name one template.
	const choices = [ null ].concat( licenses );

	return {
		// As on Special:Upload, a heading is shown but cannot be chosen.
		items: choices.map( ( choice, index ) => ( choice === null ?
			{ value: index, label: noneLabel } :
			{ value: index, label: choice.label, disabled: choice.wikitext === undefined }
		) ),

		/**
		 * @param {number} value A menu item's
		 * @return {?Object} Null for none
		 */
		licenseAt: ( value ) => choices[ value ],

		/**
		 * @param {?Object} license One from the list, or null for none
		 * @return {number}
		 */
		valueOf: ( license ) => choices.indexOf( license ),

		/**
		 * @param {number} value A menu item's
		 * @return {number} How many headings it is listed under
		 */
		depthAt: ( value ) => ( choices[ value ] === null ? 0 : choices[ value ].depth )
	};
}

module.exports = { createLicenseMenu: createLicenseMenu };
