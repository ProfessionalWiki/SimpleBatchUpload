'use strict';

const { copyText, copyAndConfirm } = require( '../../../res/ext.SimpleBatchUpload/clipboard.js' );
const { fakeClipboard, forgetClipboard } = require( '../fakeClipboard.js' );

/**
 * The copy command of a page without the Clipboard API. It copies what is
 * selected in the focused field, which is what this keeps.
 *
 * @param {boolean} works Whether the browser lets it copy
 * @return {string[]}
 */
function copyCommand( works ) {
	const copied = [];

	document.execCommand = ( command ) => {
		const field = document.activeElement;

		if ( command === 'copy' && works ) {
			copied.push( 'value' in field ?
				field.value.slice( field.selectionStart, field.selectionEnd ) :
				document.getSelection().toString() );
		}

		return works;
	};

	return copied;
}

afterEach( () => {
	forgetClipboard();
	delete document.execCommand;
} );

describe( 'copyText', () => {
	it( 'puts the text on the clipboard', async () => {
		const clipboard = fakeClipboard();

		await copyText( 'File:A.jpg' );

		expect( clipboard ).toEqual( [ 'File:A.jpg' ] );
	} );

	it( 'says the text was copied', async () => {
		fakeClipboard();

		expect( await copyText( 'File:A.jpg' ) ).toBe( true );
	} );

	it( 'copies with the copy command on a page without the Clipboard API', async () => {
		// Served over plain HTTP, as many wikis on an intranet are.
		const copied = copyCommand( true );

		await copyText( 'File:A.jpg' );

		expect( copied ).toEqual( [ 'File:A.jpg' ] );
	} );

	it( 'copies with the copy command when the clipboard refuses', async () => {
		fakeClipboard( () => Promise.reject( new Error( 'NotAllowedError' ) ) );
		const copied = copyCommand( true );

		await copyText( 'File:A.jpg' );

		expect( copied ).toEqual( [ 'File:A.jpg' ] );
	} );

	it( 'says nothing was copied when the browser refuses the copy command', async () => {
		copyCommand( false );

		expect( await copyText( 'File:A.jpg' ) ).toBe( false );
	} );

	it( 'gives keyboard focus back to the button that asked', async () => {
		const button = document.createElement( 'button' );
		document.body.appendChild( button );
		button.focus();
		copyCommand( true );

		await copyText( 'File:A.jpg' );

		expect( document.activeElement ).toBe( button );
		button.remove();
	} );

	it( 'leaves nothing of its own on the page', async () => {
		const before = document.body.innerHTML;
		copyCommand( true );

		await copyText( 'File:A.jpg' );

		expect( document.body.innerHTML ).toBe( before );
	} );
} );

describe( 'copyAndConfirm', () => {
	it( 'says the text was copied', async () => {
		fakeClipboard();

		await copyAndConfirm( 'File:A.jpg' );

		expect( mw.notify.mock.calls[ 0 ][ 0 ] ).toBe( 'mw-widgets-copytextlayout-copy-success' );
	} );

	it( 'says when it could not copy', async () => {
		copyCommand( false );

		await copyAndConfirm( 'File:A.jpg' );

		expect( mw.notify.mock.calls[ 0 ][ 0 ] ).toBe( 'mw-widgets-copytextlayout-copy-fail' );
	} );

	it( 'says it as an error when it could not copy', async () => {
		copyCommand( false );

		await copyAndConfirm( 'File:A.jpg' );

		expect( mw.notify.mock.calls[ 0 ][ 1 ].type ).toBe( 'error' );
	} );
} );
