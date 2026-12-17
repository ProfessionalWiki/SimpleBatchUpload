'use strict';

/**
 * What can be copied of a file on the wiki, to paste into a page or a template.
 * Each choice's value is the text it copies.
 *
 * Every name is the file's name on the wiki, without the namespace. The
 * namespace is written as File, which every wiki understands whatever its
 * language.
 *
 * @param {string} name
 * @param {boolean} previewable Whether the wiki can draw a thumbnail of it
 * @return {{value: string, label: string}[]}
 */
function choicesFor( name, previewable ) {
	const choices = [ {
		value: name,
		label: mw.msg( 'simplebatchupload-copy-as-file-name' )
	} ];

	if ( previewable ) {
		choices.push( {
			value: '[[File:' + name + '|thumb]]',
			label: mw.msg( 'simplebatchupload-copy-as-thumbnail' )
		} );
	}

	choices.push( {
		value: '[[:File:' + name + ']]',
		label: mw.msg( 'simplebatchupload-copy-as-wiki-link' )
	} );

	return choices;
}

/**
 * @param {string[]} names
 * @return {string}
 */
function galleryOf( names ) {
	return [ '<gallery>' ]
		.concat( names.map( ( name ) => 'File:' + name ), [ '</gallery>' ] )
		.join( '\n' );
}

module.exports = { choicesFor: choicesFor, galleryOf: galleryOf };
