'use strict';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/**
 * Has mw.language write numbers as Persian does, so a count that went through it
 * reads differently from one that did not, however small.
 */
function writeNumbersInPersian() {
	mw.language.convertNumber = ( number ) => String( number ).replace(
		/\d/g,
		( digit ) => PERSIAN_DIGITS[ digit ]
	);
}

module.exports = { writeNumbersInPersian: writeNumbersInPersian };
