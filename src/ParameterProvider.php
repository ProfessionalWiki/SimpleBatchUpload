<?php
/**
 * File containing the ParameterProvider class
 *
 * @copyright (C) 2016 - 2017, Stephan Gambke
 * @license GPL-2.0-or-later
 *
 * This software is free software; you can redistribute it and/or
 * modify it under the terms of the GNU General Public License
 * as published by the Free Software Foundation; either version 2
 * of the License, or (at your option) any later version.
 *
 * This software is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, see <http://www.gnu.org/licenses/>.
 *
 * @file
 * @ingroup SimpleBatchUpload
 */

namespace MediaWiki\Extension\SimpleBatchUpload;

use MediaWiki\Message\Message;

/**
 * Class ParameterProvider
 *
 * @package SimpleBatchUpload
 */
class ParameterProvider {

	private const IDX_TEMPLATENAME = 0;
	private const IDX_TEMPLATEPARAMETERS = 1;
	private const IDX_COMMENT = 2;
	private const IDX_SPECIALPAGETITLE = 3;

	private $templateName;
	private $parameters = null;

	/**
	 * @param string|null $templateName
	 */
	public function __construct( $templateName ) {
		$this->templateName = $templateName ? $templateName : '';
	}

	public function getUploadPageText(): string {
		if ( $this->templateName === '' ) {
			return $this->getDefaultUploadPageText();
		}

		return '{{' . $this->getParameter( self::IDX_TEMPLATENAME ) . $this->getParameter( self::IDX_TEMPLATEPARAMETERS ) . '}}';
	}

	private function getDefaultUploadPageText(): string {
		// Special:Upload's default, so a wiki sets the text its new files start with once for both forms.
		$description = Message::newFromKey( 'upload-default-description' )->inContentLanguage();

		return $description->isDisabled() ? '' : $description->plain();
	}

	private function getParameter( int $key ): string {
		if ( $this->parameters === null ) {
			$this->populateParameters();
		}
		return $this->parameters[ $key ];
	}

	private function populateParameters() {
		if ( $this->templateName === '' || $this->populateParametersFromKey() === false ) {
			$this->populateParametersFromDefaults();
		}
	}

	private function populateParametersFromKey(): bool {
		// The wiki's configuration, not interface text, so not in the reader's language.
		$paramMsg = Message::newFromKey( 'simplebatchupload-parameters' )->inContentLanguage();

		if ( $paramMsg->exists() ) {

			$paramLines = explode( "\n", $paramMsg->plain() );
			$paramSet = array_map( [ $this, 'parseParamLine' ], $paramLines );
			$paramMap = array_combine( array_column( $paramSet, 0 ), $paramSet );

			if ( array_key_exists( $this->templateName, $paramMap ) ) {
				$this->setParameters( $this->templateName, '', $paramMap[ $this->templateName ][ 1 ], $paramMap[ $this->templateName ][ 2 ] );
				return true;
			}
		}
		return false;
	}

	private function populateParametersFromDefaults(): void {
		// The summary is saved with the upload; the page title is interface text.
		$this->setParameters(
			$this->templateName,
			'',
			Message::newFromKey( 'simplebatchupload-comment' )->inContentLanguage()->text(),
			Message::newFromKey( 'batchupload' )->text()
		);
	}

	/**
	 * @param string $templateName
	 * @param string $templateParameters
	 * @param string $uploadComment
	 * @param string $specialPageTitle
	 */
	private function setParameters( $templateName, $templateParameters, $uploadComment, $specialPageTitle ) {
		$this->parameters = [
			self::IDX_TEMPLATENAME => $templateName,
			self::IDX_TEMPLATEPARAMETERS => $templateParameters,
			self::IDX_COMMENT => $uploadComment,
			self::IDX_SPECIALPAGETITLE => $specialPageTitle,
		];
	}

	public function getUploadComment(): string {
		return $this->getParameter( self::IDX_COMMENT );
	}

	public function getSpecialPageTitle(): string {
		return $this->getParameter( self::IDX_SPECIALPAGETITLE );
	}

	public function addTemplateParameter( string $parameter ) {
		if ( $this->parameters === null ) {
			$this->populateParameters();
		}

		$this->parameters[ self::IDX_TEMPLATEPARAMETERS ] .= '|' . $parameter;
	}

	/**
	 * @param string $paramLine
	 * @return string[]
	 */
	private function parseParamLine( string $paramLine ): array {
		return array_replace( [ '', '', '' ], array_map( 'trim', explode( '|', $paramLine, 3 ) ) );
	}

}
