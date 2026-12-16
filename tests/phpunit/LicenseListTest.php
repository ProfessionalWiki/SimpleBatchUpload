<?php

namespace MediaWiki\Extension\SimpleBatchUpload\Tests;

use MediaWiki\Context\RequestContext;
use MediaWiki\Extension\SimpleBatchUpload\LicenseList;
use MediaWiki\MainConfigNames;
use MediaWiki\Request\FauxRequest;
use MediaWiki\ResourceLoader\Context;
use MediaWikiIntegrationTestCase;

/**
 * Integration, for the messages a wiki overrides on its own pages, which a
 * label or the list itself can be.
 *
 * @covers \MediaWiki\Extension\SimpleBatchUpload\LicenseList
 * @group SimpleBatchUpload
 * @group Database
 */
class LicenseListTest extends MediaWikiIntegrationTestCase {

	protected function setUp(): void {
		parent::setUp();
		$this->overrideConfigValue( MainConfigNames::UseDatabaseMessages, true );
	}

	private function itemsFor( string $definition ): array {
		return ( new LicenseList( $definition, 'Licensing', RequestContext::getMain() ) )->getItems();
	}

	private function moduleItemsFor( string $language ): array {
		$context = new Context(
			$this->getServiceContainer()->getResourceLoader(),
			new FauxRequest( [ 'lang' => $language ] )
		);

		return LicenseList::getModuleItems( $context, $this->getServiceContainer()->getMainConfig() );
	}

	public function testOffersALicenseUnderItsLabelWithTheSectionAFilePageGets(): void {
		$this->assertSame(
			[ [ 'label' => 'CC BY 4.0', 'depth' => 0, 'wikitext' => "== Licensing ==\n{{Cc-by-4.0}}" ] ],
			$this->itemsFor( '* Cc-by-4.0|CC BY 4.0' )
		);
	}

	public function testKeepsTheTemplateParametersBeforeTheLastPipe(): void {
		$this->assertSame(
			"== Licensing ==\n{{Cc-by-4.0|attribution=Ann}}",
			$this->itemsFor( '* Cc-by-4.0|attribution=Ann|CC BY 4.0' )[0]['wikitext']
		);
	}

	public function testOffersAHeadingWithoutASection(): void {
		$this->assertArrayNotHasKey( 'wikitext', $this->itemsFor( "* Own work\n** Cc-by-4.0|CC BY 4.0" )[0] );
	}

	public function testLeavesOutAHeadingWithNoLicenseUnderIt(): void {
		$definition = "* Own work\n* Not own work\n** Pd|Public domain\n** From Flickr";

		$this->assertSame(
			[ 'Not own work', 'Public domain' ],
			array_column( $this->itemsFor( $definition ), 'label' )
		);
	}

	public function testOffersALineWithoutATemplateAsAChoiceThatAddsNothing(): void {
		$this->assertSame(
			[ [ 'label' => 'Not sure', 'depth' => 0, 'wikitext' => '' ] ],
			$this->itemsFor( '* |Not sure' )
		);
	}

	public function testNestsEachLicenseUnderTheHeadingsAboveIt(): void {
		$definition = "* Own work\n** Photos\n*** Cc-by-4.0|CC BY 4.0\n* Not own work\n** Pd|Public domain\n* Gfdl|GFDL";

		$this->assertSame(
			[ 'Own work' => 0, 'Photos' => 1, 'CC BY 4.0' => 2, 'Not own work' => 0, 'Public domain' => 1, 'GFDL' => 1 ],
			array_column( $this->itemsFor( $definition ), 'depth', 'label' )
		);
	}

	public function testSkipsLinesThatAreNotListItems(): void {
		$this->assertSame(
			[ 'CC BY 4.0' ],
			array_column( $this->itemsFor( "Pick one:\n* Cc-by-4.0|CC BY 4.0\n" ), 'label' )
		);
	}

	public function testOffersNothingWhenNoLineIsALicense(): void {
		$this->assertSame( [], $this->itemsFor( "* Own work\n* Not own work" ) );
	}

	public function testShowsALabelThatIsAMessageKeyAsThatMessage(): void {
		$this->editPage( 'MediaWiki:Cc-by-label', 'Creative Commons Attribution' );

		$this->assertSame(
			[ 'Creative Commons Attribution' ],
			array_column( $this->itemsFor( '* Cc-by-4.0|cc-by-label' ), 'label' )
		);
	}

	public function testShowsAHeadingThatIsAMessageKeyAsThatMessage(): void {
		$this->editPage( 'MediaWiki:Own-work-label', 'Own work' );

		$this->assertSame(
			[ 'Own work', 'CC BY 4.0' ],
			array_column( $this->itemsFor( "* own-work-label\n** Cc-by-4.0|CC BY 4.0" ), 'label' )
		);
	}

	public function testModuleOffersTheWikisOwnListOverATranslation(): void {
		$this->editPage( 'MediaWiki:Licenses', '* Cc-by-4.0|CC BY 4.0' );
		$this->editPage( 'MediaWiki:Licenses/de', '* Cc-by-4.0|CC BY 4.0 auf Deutsch' );

		$this->assertSame( [ 'CC BY 4.0' ], array_column( $this->moduleItemsFor( 'de' ), 'label' ) );
	}

	public function testModuleOffersATranslatedListWhereTheWikiKeepsThem(): void {
		$this->overrideConfigValue( MainConfigNames::ForceUIMsgAsContentMsg, [ 'licenses' ] );
		$this->editPage( 'MediaWiki:Licenses', '* Cc-by-4.0|CC BY 4.0' );
		$this->editPage( 'MediaWiki:Licenses/de', '* Cc-by-4.0|CC BY 4.0 auf Deutsch' );

		$this->assertSame( [ 'CC BY 4.0 auf Deutsch' ], array_column( $this->moduleItemsFor( 'de' ), 'label' ) );
	}

	public function testModuleShowsLabelsInTheReadersLanguage(): void {
		$this->editPage( 'MediaWiki:Licenses', '* Cc-by-4.0|cc-by-label' );
		$this->editPage( 'MediaWiki:Cc-by-label', 'Creative Commons Attribution' );
		$this->editPage( 'MediaWiki:Cc-by-label/de', 'Creative Commons Namensnennung' );

		$this->assertSame( [ 'Creative Commons Namensnennung' ], array_column( $this->moduleItemsFor( 'de' ), 'label' ) );
	}

	public function testModuleWritesTheSectionHeadingInTheWikisLanguage(): void {
		$this->editPage( 'MediaWiki:Licenses', '* Cc-by-4.0|CC BY 4.0' );

		$this->assertSame( "== Licensing ==\n{{Cc-by-4.0}}", $this->moduleItemsFor( 'de' )[0]['wikitext'] );
	}

	public function testModuleLeavesTheSectionHeadingToEachReaderWhereTheWikiAsks(): void {
		$this->overrideConfigValue( MainConfigNames::ForceUIMsgAsContentMsg, [ 'license-header' ] );
		$this->editPage( 'MediaWiki:Licenses', '* Cc-by-4.0|CC BY 4.0' );

		$this->assertSame(
			"== {{int:license-header}} ==\n{{Cc-by-4.0}}",
			$this->moduleItemsFor( 'de' )[0]['wikitext']
		);
	}

	public function testModuleFallsBackToTheWikisOwnListWhereATranslatedOneIsMissing(): void {
		// German falls back to English, so on a French wiki it reaches no list of its own.
		$this->overrideConfigValues( [
			MainConfigNames::LanguageCode => 'fr',
			MainConfigNames::ForceUIMsgAsContentMsg => [ 'licenses' ],
		] );
		$this->editPage( 'MediaWiki:Licenses', '* Cc-by-4.0|CC BY 4.0' );

		$this->assertSame( [ 'CC BY 4.0' ], array_column( $this->moduleItemsFor( 'de' ), 'label' ) );
	}

}
