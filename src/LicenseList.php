<?php

namespace MediaWiki\Extension\SimpleBatchUpload;

use MediaWiki\Config\Config;
use MediaWiki\MainConfigNames;
use MediaWiki\MediaWikiServices;
use MediaWiki\ResourceLoader\Context;
use MessageLocalizer;

/**
 * The licenses MediaWiki:Licenses lists, read as Special:Upload reads them.
 *
 * @phpstan-type Item array{label: string, depth: int, wikitext?: string}
 */
class LicenseList {

	public function __construct(
		private readonly string $definition,
		private readonly string $sectionHeading,
		private readonly MessageLocalizer $localizer
	) {
	}

	/**
	 * The ext.SimpleBatchUpload package file, in the reader's language.
	 *
	 * @return list<Item>
	 */
	public static function getModuleItems( Context $context, Config $config ): array {
		return ( new self( self::definitionFor( $context ), self::sectionHeadingFor( $config ), $context ) )->getItems();
	}

	/**
	 * A wiki that lists the message in $wgForceUIMsgAsContentMsg keeps its translations on subpages, and its own list
	 * stands in for a language that has none (T3495).
	 */
	private static function definitionFor( Context $context ): string {
		$definition = $context->msg( 'licenses' )->inContentLanguage();

		if ( $definition->isDisabled() ) {
			$definition = $context->msg( 'licenses' )->inLanguage(
				MediaWikiServices::getInstance()->getContentLanguage()
			);
		}

		return $definition->plain();
	}

	private static function sectionHeadingFor( Config $config ): string {
		if ( in_array( 'license-header', (array)$config->get( MainConfigNames::ForceUIMsgAsContentMsg ) ) ) {
			return '{{int:license-header}}';
		}

		return wfMessage( 'license-header' )->inContentLanguage()->text();
	}

	/**
	 * Licenses, and the headings they are listed under, in the order listed. Each has a label and how deeply it is
	 * nested; a license also has the wikitext a new file page gets for it, which is empty for a line without a
	 * template. Empty when no line is a license, leaving nothing to choose.
	 *
	 * @return list<Item>
	 */
	public function getItems(): array {
		$items = [];
		$headings = [];
		$headingsShown = 0;

		foreach ( explode( "\n", $this->definition ) as $line ) {
			if ( !str_starts_with( $line, '*' ) ) {
				continue;
			}

			$stars = strspn( $line, '*' );
			$text = ltrim( substr( $line, $stars ), ' ' );

			if ( str_contains( $text, '|' ) ) {
				$items = array_merge( $items, $this->headingItems( $headings, $headingsShown ) );
				$headingsShown = count( $headings );
				$items[] = $this->licenseItem( $text, $headingsShown );
			} else {
				$headings = array_slice( $headings, 0, $stars - 1 );
				$headingsShown = min( $headingsShown, count( $headings ) );
				$headings[] = $text;
			}
		}

		return $items;
	}

	/**
	 * The headings above a license that no earlier license has shown: like Special:Upload, a heading shows only
	 * once a license is listed under it.
	 *
	 * @param string[] $headings
	 * @return list<Item>
	 */
	private function headingItems( array $headings, int $shown ): array {
		$items = [];

		for ( $depth = $shown; $depth < count( $headings ); $depth++ ) {
			$items[] = [ 'label' => $this->labelFor( $headings[$depth] ), 'depth' => $depth ];
		}

		return $items;
	}

	/**
	 * The label follows the last pipe, so the template can take parameters.
	 *
	 * @return Item
	 */
	private function licenseItem( string $text, int $depth ): array {
		$parts = explode( '|', $text );
		$label = array_pop( $parts );

		return [
			'label' => $this->labelFor( $label ),
			'depth' => $depth,
			'wikitext' => $this->sectionFor( implode( '|', $parts ) ),
		];
	}

	/**
	 * Like Special:Upload, a line without a template adds nothing.
	 */
	private function sectionFor( string $template ): string {
		return $template === '' ? '' : '== ' . $this->sectionHeading . " ==\n{{" . $template . '}}';
	}

	private function labelFor( string $text ): string {
		$message = $this->localizer->msg( $text );

		return $message->exists() ? $message->text() : $text;
	}

}
