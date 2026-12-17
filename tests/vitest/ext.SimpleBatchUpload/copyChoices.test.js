'use strict';

const { choicesFor, galleryOf } = require( '../../../res/ext.SimpleBatchUpload/copyChoices.js' );

function labels( choices ) {
	return choices.map( ( choice ) => choice.label );
}

function textFor( choices, label ) {
	return choices.find( ( choice ) => choice.label === label ).value;
}

describe( 'choicesFor', () => {
	it( 'offers the file name, a thumbnail and a wiki link for a file the wiki can preview', () => {
		expect( labels( choicesFor( 'Pond 1.jpg', true ) ) ).toEqual( [
			'simplebatchupload-copy-as-file-name',
			'simplebatchupload-copy-as-thumbnail',
			'simplebatchupload-copy-as-wiki-link'
		] );
	} );

	it( 'offers no thumbnail of a file the wiki cannot preview', () => {
		expect( labels( choicesFor( 'Notes.docx', false ) ) )
			.not.toContain( 'simplebatchupload-copy-as-thumbnail' );
	} );

	it( 'copies the file name as it is', () => {
		expect( textFor( choicesFor( 'Pond 1.jpg', true ), 'simplebatchupload-copy-as-file-name' ) )
			.toBe( 'Pond 1.jpg' );
	} );

	it( 'copies a thumbnail as the wikitext that shows one', () => {
		expect( textFor( choicesFor( 'Pond 1.jpg', true ), 'simplebatchupload-copy-as-thumbnail' ) )
			.toBe( '[[File:Pond 1.jpg|thumb]]' );
	} );

	it( 'copies a wiki link to the file page rather than to the file itself', () => {
		expect( textFor( choicesFor( 'Notes.docx', false ), 'simplebatchupload-copy-as-wiki-link' ) )
			.toBe( '[[:File:Notes.docx]]' );
	} );
} );

describe( 'galleryOf', () => {
	it( 'puts every file in one gallery, a line each, in the order given', () => {
		expect( galleryOf( [ 'B.jpg', 'A.jpg', 'C.jpg' ] ) )
			.toBe( '<gallery>\nFile:B.jpg\nFile:A.jpg\nFile:C.jpg\n</gallery>' );
	} );
} );
