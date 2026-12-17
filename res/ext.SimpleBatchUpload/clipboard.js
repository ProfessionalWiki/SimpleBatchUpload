'use strict';

/**
 * Puts text on the clipboard.
 *
 * Browsers offer the Clipboard API only to pages served over HTTPS, and many
 * wikis on an intranet are served over plain HTTP. The copy command still works
 * there, as long as it runs while the press that asked for it is being handled.
 *
 * @param {string} text
 * @return {Promise<boolean>} Whether the text is on the clipboard
 */
function copyText( text ) {
	if ( navigator.clipboard ) {
		return navigator.clipboard.writeText( text ).then(
			() => true,
			() => copyBySelecting( text )
		);
	}

	return Promise.resolve( copyBySelecting( text ) );
}

/**
 * The copy command copies what is selected, so the text is put in a field of
 * its own for the moment it takes. Focus goes with the selection and is handed
 * back, or it would fall to the page body.
 *
 * @param {string} text
 * @return {boolean}
 */
function copyBySelecting( text ) {
	const focused = document.activeElement;
	const field = document.createElement( 'textarea' );

	field.value = text;
	field.setAttribute( 'readonly', '' );
	// Fixed, so focusing it does not scroll the page to wherever it was added.
	field.style.position = 'fixed';
	field.style.top = '0';
	field.style.opacity = '0';
	document.body.appendChild( field );
	field.focus();
	field.select();

	const copied = document.execCommand( 'copy' );

	field.remove();
	focused.focus();

	return copied;
}

/**
 * Says whether the copy worked, as nothing on the page changes either way.
 *
 * @param {string} text
 * @return {Promise}
 */
function copyAndConfirm( text ) {
	return copyText( text ).then( ( copied ) => {
		mw.notify(
			mw.msg( copied ?
				'mw-widgets-copytextlayout-copy-success' :
				'mw-widgets-copytextlayout-copy-fail'
			),
			{ type: copied ? 'success' : 'error', tag: 'simplebatchupload-copy' }
		);
	} );
}

module.exports = { copyText: copyText, copyAndConfirm: copyAndConfirm };
