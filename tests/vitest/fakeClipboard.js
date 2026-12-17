'use strict';

/**
 * Gives the page the clipboard a page served over HTTPS has, keeping what is
 * written to it. jsdom has none, like a page served over plain HTTP.
 *
 * @param {Function} [writeText] In place of one that keeps the text
 * @return {string[]} Everything written to it, oldest first
 */
function fakeClipboard( writeText ) {
	const written = [];

	Object.defineProperty( navigator, 'clipboard', {
		configurable: true,
		value: {
			writeText: writeText || ( ( text ) => {
				written.push( text );
				return Promise.resolve();
			} )
		}
	} );

	return written;
}

function forgetClipboard() {
	delete navigator.clipboard;
}

module.exports = { fakeClipboard: fakeClipboard, forgetClipboard: forgetClipboard };
