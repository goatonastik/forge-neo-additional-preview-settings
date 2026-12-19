# Decisions

## DEC-0001 · 2026-12-18 · Standalone browser controls · Implemented

Use the [Forge UI hooks](javascript/preview-controls.js) and [scoped styles](style.css) to leave the host installation and user CSS intact. The input toggle sits outside the mode tabs because Forge uses button order to choose the submission mode. Keep the editor mounted so restoring it needs no image transfer. Avoid a backend dependency. Revisit if Forge changes tab or gallery markup. [DEC-0003](DECISIONS.md) supersedes the browser-only implementation for saved defaults.

## DEC-0002 · 2026-12-18 · Resize the gallery and its column together · Tested in isolation

A popover provides independent height and width adjustments without taking toolbar space. Constrain width to reserve settings space. Let Forge switch between grid and stacked layouts. Checking for grid too early prevented width restoration after a narrow window, so restored width now depends on row size.

Chrome tests with a Gradio 4.40.0 fixture, synthetic images, Forge styles and native divider covered folding, Batch visibility, restoring a test value, opening and closing the menu, gallery remount, thumbnail and action placement, width restoration and reset. Tested window widths from 390 to 2560 pixels. Full inference and the live Forge drawing canvas were outside the fixture.

## DEC-0003 · 2026-12-18 · Input display and wheel settings · Implemented and fixture tested

The requested persistent defaults supersede the browser-only design in [DEC-0001](DECISIONS.md). The [settings callback](scripts/neo_preview_settings.py) registers six Forge options. [Input controls](javascript/input-controls.js) use the mounted canvas for thumbnail display and native file drops. The preferred mode is separate from temporary page changes. The two eyes are independent and opt-in.

A local wheel customization already allowed brush adjustments while suppressing ordinary zoom. Keep the Forge default untouched. Explicit bindings use a weak map of editor instances observed through drawImage to update image and brush coordinates together. Recheck this hook if Forge exposes a public editor API or changes its canvas internals.

Chrome fixture tests used ForgeCanvas, Gradio 4.40.0 and a synthetic 800 × 400 file. Verified thumbnail drop, mode switching, 340 × 207 sizing, both eyes, Batch availability, output resize menu, zoom selection and brush width. Verified option construction separately. Live generation, settings persistence across an actual backend restart and alternate browser engines remain untested.

## DEC-0004 · 2026-12-18 · Preview workspace, references and concealment · Fixture tested

The [workspace module](javascript/workspace.js) adds automatic input shrinking, hover previews, a floating output mirror, native generation action shortcuts, comparison layers and browser layouts. Keep references in page memory and export only settings and layout data. Previous means the selected result at generation start. The comparison layers share transforms without changing the source editor. Preserve existing concealment on preset load. The user excluded blur.

Chrome tests used a local Gradio 4.40 fixture with the Forge canvas, synthetic images and simulated generation progress. Tested input and output drag sizing, compact and custom modes, sticky controls, reference selection, hold reveal, global hiding during typing, swapped columns, preset restoration and settings file round-trip. Live inference, other extensions and cross-install migration remain unverified. Revisit if Forge changes its progress nodes or gallery structure.
