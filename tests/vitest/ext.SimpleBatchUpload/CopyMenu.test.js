'use strict';

const { mount, flushPromises } = require( '@vue/test-utils' );
const { fakeClipboard, forgetClipboard } = require( '../fakeClipboard.js' );

let CopyMenu;

beforeAll( async () => {
	CopyMenu = ( await import( '../../../res/ext.SimpleBatchUpload/CopyMenu.vue' ) ).default;
} );

afterEach( forgetClipboard );

function copyMenu() {
	return mount( CopyMenu, {
		props: { uploadedName: 'Photo.jpg', previewable: true, label: 'Copy Photo.jpg' }
	} );
}

function toggle( wrapper ) {
	return wrapper.find( 'button' );
}

function isOpen( wrapper ) {
	return toggle( wrapper ).attributes( 'aria-expanded' ) === 'true';
}

function choice( wrapper, label ) {
	return wrapper.findAll( '.cdx-menu-item' ).find( ( item ) => item.text() === label );
}

async function press( wrapper, key ) {
	await toggle( wrapper ).trigger( 'keydown', { key: key } );
}

/**
 * Opens the menu the way Enter or Space on a closed button does: through the
 * click Codex's button sends for them.
 *
 * @param {Object} wrapper
 */
async function open( wrapper ) {
	await toggle( wrapper ).trigger( 'click' );
}

describe( 'CopyMenu', () => {
	it( 'lists the choices once opened', async () => {
		const wrapper = copyMenu();

		await open( wrapper );

		expect( wrapper.findAll( '.cdx-menu-item' ).map( ( item ) => item.text() ) ).toEqual( [
			'simplebatchupload-copy-as-file-name',
			'simplebatchupload-copy-as-thumbnail',
			'simplebatchupload-copy-as-wiki-link'
		] );
	} );

	it( 'opens with Arrow Down', async () => {
		const wrapper = copyMenu();

		await press( wrapper, 'ArrowDown' );

		expect( isOpen( wrapper ) ).toBe( true );
	} );

	it( 'copies the choice clicked', async () => {
		const clipboard = fakeClipboard();
		const wrapper = copyMenu();

		await open( wrapper );
		await choice( wrapper, 'simplebatchupload-copy-as-thumbnail' ).trigger( 'click' );
		await flushPromises();

		expect( clipboard ).toEqual( [ '[[File:Photo.jpg|thumb]]' ] );
	} );

	it( 'closes once a choice is picked', async () => {
		fakeClipboard();
		const wrapper = copyMenu();

		await open( wrapper );
		await choice( wrapper, 'simplebatchupload-copy-as-thumbnail' ).trigger( 'click' );

		expect( isOpen( wrapper ) ).toBe( false );
	} );

	it( 'copies again when the same choice is picked twice', async () => {
		const clipboard = fakeClipboard();
		const wrapper = copyMenu();

		await open( wrapper );
		await choice( wrapper, 'simplebatchupload-copy-as-file-name' ).trigger( 'click' );
		await open( wrapper );
		await choice( wrapper, 'simplebatchupload-copy-as-file-name' ).trigger( 'click' );
		await flushPromises();

		expect( clipboard ).toEqual( [ 'Photo.jpg', 'Photo.jpg' ] );
	} );

	it( 'copies the choice arrowed to when Enter is pressed', async () => {
		const clipboard = fakeClipboard();
		const wrapper = copyMenu();

		await open( wrapper );
		await press( wrapper, 'ArrowDown' );
		await press( wrapper, 'ArrowDown' );
		await press( wrapper, 'Enter' );
		await flushPromises();

		expect( clipboard ).toEqual( [ '[[File:Photo.jpg|thumb]]' ] );
	} );

	it( 'stays closed after the click the key sends, once that key has copied', async () => {
		// Codex's button clicks itself on keyup of Enter or Space, after the
		// menu has already copied and closed on keydown.
		fakeClipboard();
		const wrapper = copyMenu();

		await open( wrapper );
		await press( wrapper, 'ArrowDown' );
		await press( wrapper, 'Enter' );
		await toggle( wrapper ).trigger( 'keyup', { key: 'Enter' } );

		expect( isOpen( wrapper ) ).toBe( false );
	} );

	it( 'does not copy when Tab leaves it', async () => {
		const clipboard = fakeClipboard();
		const wrapper = copyMenu();

		await open( wrapper );
		await press( wrapper, 'ArrowDown' );
		await press( wrapper, 'Tab' );
		await flushPromises();

		expect( clipboard ).toEqual( [] );
	} );

	it( 'closes when Tab leaves it', async () => {
		const wrapper = copyMenu();

		await open( wrapper );
		await press( wrapper, 'Tab' );

		expect( isOpen( wrapper ) ).toBe( false );
	} );

	it( 'tells a screen reader which choice is highlighted', async () => {
		const wrapper = copyMenu();

		await open( wrapper );
		await press( wrapper, 'ArrowDown' );

		expect( toggle( wrapper ).attributes( 'aria-activedescendant' ) )
			.toBe( wrapper.find( '.cdx-menu-item--highlighted' ).attributes( 'id' ) );
	} );

	it( 'closes on a press anywhere else', async () => {
		const wrapper = copyMenu();

		await open( wrapper );
		document.body.dispatchEvent( new Event( 'pointerdown', { bubbles: true } ) );
		await wrapper.vm.$nextTick();

		expect( isOpen( wrapper ) ).toBe( false );
	} );
} );
