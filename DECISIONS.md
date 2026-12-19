# Decisions

## DEC-0001 · 2026-12-18 · Standalone browser controls · Implemented

Use the [Forge UI hooks](javascript/preview-controls.js) and [scoped styles](style.css) to leave the host installation and user CSS intact. The input toggle sits outside the mode tabs because Forge uses button order to choose the submission mode. Keep the editor mounted so restoring it needs no image transfer. Avoid a backend dependency. Revisit if Forge changes tab or gallery markup.

## DEC-0002 · 2026-12-18 · Resize the gallery and its column together · Tested in isolation

A popover provides independent height and width adjustments without taking toolbar space. Constrain width to reserve settings space. Let Forge switch between grid and stacked layouts. Checking for grid too early prevented width restoration after a narrow window, so restored width now depends on row size.

Chrome tests with a Gradio 4.40.0 fixture, synthetic images, Forge styles and native divider covered folding, Batch visibility, restoring a test value, opening and closing the menu, gallery remount, thumbnail and action placement, width restoration and reset. Tested window widths from 390 to 2560 pixels. Full inference and the live Forge drawing canvas were outside the fixture.
