<template>
	<span ref="root" class="ext-sbu-copy">
		<!-- A select-only combobox, as Codex's Select is: its menu's items are
		options, so the button names the highlighted one for screen readers. -->
		<cdx-button
			weight="quiet"
			role="combobox"
			aria-haspopup="listbox"
			:aria-label="label"
			:aria-expanded="expanded"
			:aria-controls="expanded ? menuId : undefined"
			:aria-activedescendant="highlightedId"
			@click="onClick"
			@keydown="onKeydown"
			@keyup="onKeyup"
			@blur="expanded = false"
		>
			<cdx-icon :icon="icons.cdxIconCopy"></cdx-icon>
		</cdx-button>
		<!-- Only while open: every row on the wiki has one, and a list of a
		thousand drawn again would otherwise lay each closed menu out. Nothing is
		ever selected: each choice copies, and picking it again copies again. -->
		<cdx-menu
			v-if="expanded"
			:id="menuId"
			ref="menu"
			v-model:expanded="expanded"
			:selected="null"
			:menu-items="choices"
			@update:selected="copyAndConfirm"
		></cdx-menu>
	</span>
</template>

<script>
const { defineComponent, computed, onUnmounted, ref, watch } = require( 'vue' );
const { CdxButton, CdxIcon, CdxMenu, useGeneratedId } = require( './codex.js' );
const icons = require( './icons.json' );
const { choicesFor } = require( './copyChoices.js' );
const { copyAndConfirm } = require( './clipboard.js' );

module.exports = exports = defineComponent( {
	name: 'CopyMenu',

	components: { CdxButton, CdxIcon, CdxMenu },

	props: {
		uploadedName: { type: String, required: true },
		previewable: { type: Boolean, required: true },
		// What the button is called, as it shows only an icon.
		label: { type: String, required: true }
	},

	setup( props ) {
		const root = ref( null );
		const menu = ref( null );
		const expanded = ref( false );
		const menuId = useGeneratedId( 'copy-menu' );
		// Read only by the open menu, so a row nobody opens never builds them.
		const choices = computed( () => choicesFor( props.uploadedName, props.previewable ) );

		const highlightedId = computed( () => {
			const highlighted = menu.value && menu.value.getHighlightedMenuItem();

			return highlighted ? highlighted.id : undefined;
		} );

		// Codex's button clicks itself on keyup of Enter or Space. Once the menu
		// has used the key to copy, that click would open it again.
		let keyUsed = false;

		function onClick() {
			if ( !keyUsed ) {
				expanded.value = !expanded.value;
			}
		}

		function onKeydown( event ) {
			if ( !expanded.value ) {
				// Enter and Space open it through the click they send.
				if ( event.key === 'ArrowDown' || event.key === 'ArrowUp' ) {
					event.preventDefault();
					expanded.value = true;
				}

				return;
			}

			// Codex's menu takes Tab as picking the highlighted choice, which here
			// would copy on the way out.
			if ( event.key === 'Tab' ) {
				expanded.value = false;
				return;
			}

			if ( event.key === 'Enter' || event.key === ' ' ) {
				keyUsed = true;
			}

			menu.value.delegateKeyNavigation( event );
		}

		function onKeyup() {
			setTimeout( () => {
				keyUsed = false;
			} );
		}

		// Safari does not focus a button that is clicked, so a click elsewhere
		// takes no focus from it, and its blur never closes the menu.
		function closeOnPressOutside( event ) {
			if ( !root.value.contains( event.target ) ) {
				expanded.value = false;
			}
		}

		watch( expanded, ( open ) => {
			if ( open ) {
				document.addEventListener( 'pointerdown', closeOnPressOutside, true );
			} else {
				document.removeEventListener( 'pointerdown', closeOnPressOutside, true );
			}
		} );

		onUnmounted( () => {
			document.removeEventListener( 'pointerdown', closeOnPressOutside, true );
		} );

		return {
			icons,
			root,
			menu,
			expanded,
			menuId,
			choices,
			highlightedId,
			onClick,
			onKeydown,
			onKeyup,
			copyAndConfirm
		};
	}
} );
</script>

<style lang="less">
.ext-sbu-copy {
	position: relative;
	display: inline-flex;
}

// Codex places and sizes a menu against the field it belongs to, which here is
// an icon. Hung from the button's end instead, so it opens under the button and
// over the row rather than past the list.
.ext-sbu-copy .cdx-menu {
	top: 100%;
	right: 0;
	left: auto;
	width: max-content;
}
</style>
