'use strict';

const { countMessage } = require( '../../../res/ext.SimpleBatchUpload/countMessage.js' );
const { writeNumbersInPersian } = require( '../persianDigits.js' );

describe( 'countMessage', () => {
	it( 'writes every count as the wiki\'s language does', () => {
		writeNumbersInPersian();

		expect( countMessage( 'simplebatchupload-row-nth-of', 2, 13 ) )
			.toBe( 'simplebatchupload-row-nth-of(۲|۱۳)' );
	} );
} );
