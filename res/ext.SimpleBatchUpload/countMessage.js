'use strict';

/**
 * A message whose parameters are all counts, each written as the interface
 * language writes numbers, so translations need no {{formatnum:}}.
 *
 * mw.language rather than Intl: {{PLURAL:}} reads the count back with
 * mw.language's own separators and digits, which Intl's do not always match.
 *
 * @param {string} key
 * @param {...number} counts
 * @return {string}
 */
function countMessage( key, ...counts ) {
	return mw.msg( key, ...counts.map( ( count ) => mw.language.convertNumber( count ) ) );
}

module.exports = { countMessage: countMessage };
