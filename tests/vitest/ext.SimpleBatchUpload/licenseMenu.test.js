'use strict';

const { createLicenseMenu } = require( '../../../res/ext.SimpleBatchUpload/licenseMenu.js' );

function menu() {
	return createLicenseMenu( [
		{ label: 'Own work', depth: 0 },
		{ label: 'CC BY 4.0', depth: 1, wikitext: '== Licensing ==\n{{Cc-by-4.0}}' },
		{ label: 'Public domain', depth: 1, wikitext: '== Licensing ==\n{{Pd}}' },
		{ label: 'GFDL', depth: 0, wikitext: '== Licensing ==\n{{Gfdl}}' }
	], 'None selected' );
}

function valueLabelled( label ) {
	return menu().items.find( ( item ) => item.label === label ).value;
}

describe( 'the menu of licenses', () => {
	it( 'lists none first, so a choice can be taken back, then each label as written, so typing finds it', () => {
		expect( menu().items.map( ( item ) => item.label ) )
			.toEqual( [ 'None selected', 'Own work', 'CC BY 4.0', 'Public domain', 'GFDL' ] );
	} );

	it( 'shows a heading without letting it be chosen', () => {
		expect( menu().items.filter( ( item ) => item.disabled ).map( ( item ) => item.label ) )
			.toEqual( [ 'Own work' ] );
	} );

	it( 'gives no license when none is chosen', () => {
		expect( menu().licenseAt( valueLabelled( 'None selected' ) ) ).toBeNull();
	} );

	it( 'finds the license the batch holds, among two that add the same template', () => {
		const photo = { label: 'CC BY (photo)', depth: 0, wikitext: '== Licensing ==\n{{Cc-by-4.0}}' };
		const diagram = { label: 'CC BY (diagram)', depth: 0, wikitext: '== Licensing ==\n{{Cc-by-4.0}}' };
		const twoOfOne = createLicenseMenu( [ photo, diagram ], 'None selected' );

		expect( twoOfOne.licenseAt( twoOfOne.valueOf( diagram ) ) ).toBe( diagram );
	} );

	it( 'finds none when the batch holds no license', () => {
		expect( menu().valueOf( null ) ).toBe( valueLabelled( 'None selected' ) );
	} );
} );
