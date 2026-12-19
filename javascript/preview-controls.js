(() => {
    "use strict";

    function setupInput() {
        const modes = gradioApp().querySelector("#mode_img2img");
        if (!modes || modes.previousElementSibling?.classList.contains("npc-fold")) return;

        // Forge indexes buttons inside the tabs to determine the submission mode.
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "npc-fold";
        toggle.setAttribute("aria-controls", modes.id);
        function expand(open) {
            modes.classList.toggle("npc-folded", !open);
            toggle.setAttribute("aria-expanded", String(open));
            toggle.textContent = open ? "▾  Minimize input image" : "▸  Show input image";
        }
        expand(true);
        toggle.onclick = () => expand(modes.classList.contains("npc-folded"));
        modes.before(toggle);
    }

    function setupGallery(id) {
        const root = gradioApp();
        const gallery = root.querySelector("#" + id + "_gallery");
        const row = gallery?.closest(".resize-handle-row");
        const panel = root.querySelector("#" + id + "_results_panel");
        if (!row || !panel || !HTMLElement.prototype.togglePopover || panel.querySelector(".npc-size")) return;
        const isWide = () => row.clientWidth >= 960;

        const key = "neo-preview-controls.v1." + id;
        const settings = {};
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            if (saved?.height >= 30 && saved.height <= 95) settings.height = Number(saved.height);
            if (saved?.width >= 35 && saved.width <= 75) settings.width = Number(saved.width);
        } catch { /* Storage is optional. */ }

        const menu = document.createElement("div");
        menu.className = "npc-size";
        menu.id = "npc-size-" + id;
        menu.setAttribute("popover", "auto");
        menu.setAttribute("role", "group");
        menu.setAttribute("aria-label", "Preview size");
        menu.innerHTML = `
            <div><strong>Preview size</strong><button type="button">Reset</button></div>
            <label>Height <output></output><input type="range" min="30" max="95" aria-label="Preview height"></label>
            <label>Width <output></output><input type="range" min="35" max="75" aria-label="Preview width"></label>
            <small>Height uses the window. Width shares space with settings.</small>`;
        panel.append(menu);
        const [height, width] = menu.querySelectorAll("input");
        const [hText, wText] = menu.querySelectorAll("output");

        function refresh() {
            const wide = isWide();
            width.disabled = !wide;
            width.max = wide ? Math.min(75, Math.floor(100 - 52000 / row.clientWidth)) : 75;
            height.value = settings.height ?? Math.round(100 * gallery.offsetHeight / innerHeight);
            width.value = settings.width ?? Math.round(100 - 100 * row.firstElementChild.offsetWidth / row.clientWidth);
            hText.value = settings.height ? height.value + "%" : "Default";
            wText.value = !wide ? "Auto" : settings.width ? width.value + "%" : "Default";
            const button = gallery.querySelector(".npc-resize");
            if (!button) return;
            const box = button.getBoundingClientRect();
            menu.style.left = Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, box.right - menu.offsetWidth)) + "px";
            menu.style.top = Math.max(8, Math.min(innerHeight - menu.offsetHeight - 8, box.bottom + 6)) + "px";
        }

        function apply() {
            gallery.classList.toggle("npc-height", !!settings.height);
            gallery.style.setProperty("--npc-height", (settings.height || 74) + "dvh");
            row.classList.toggle("npc-wide", !!settings.width && isWide());
            row.style.setProperty("--npc-left", (100 - (settings.width || 50)) + "%");
            if (menu.matches(":popover-open")) refresh();
        }

        function change(name, value) {
            if (value) settings[name] = value;
            else delete settings[name];
            try { localStorage.setItem(key, JSON.stringify(settings)); } catch { /* Session only. */ }
            apply();
        }
        height.oninput = () => change("height", height.valueAsNumber);
        width.oninput = () => change("width", width.valueAsNumber);
        menu.querySelector("button").onclick = () => {
            delete settings.width;
            change("height");
        };
        // Let Forge take over again when its native divider is used.
        row.addEventListener("pointerdown", event => {
            if (event.target.closest(".resize-handle") && row.classList.contains("npc-wide")) {
                row.style.gridTemplateColumns = row.firstElementChild.offsetWidth + "px 16px 1fr";
                change("width");
            }
        });
        new ResizeObserver(apply).observe(row);
        apply();

        menu.addEventListener("toggle", () => {
            if (menu.matches(":popover-open")) refresh();
        });
        window.addEventListener("scroll", () => {
            if (menu.matches(":popover-open")) refresh();
        }, { passive: true });
        // Gradio also listens for Escape to close the selected image.
        window.addEventListener("keydown", event => {
            if (event.key === "Escape" && menu.matches(":popover-open")) {
                event.stopImmediatePropagation();
                event.preventDefault();
                menu.hidePopover();
            }
        }, true);

        function mount() {
            const bar = gallery.querySelector(".preview .icon-buttons");
            if (!bar) {
                if (menu.matches(":popover-open")) menu.hidePopover();
                return;
            }
            if (bar.querySelector(".npc-resize")) return;
            const button = document.createElement("button");
            button.type = "button";
            button.className = "npc-resize";
            button.title = "Resize preview";
            button.setAttribute("aria-label", button.title);
            button.setAttribute("aria-controls", menu.id);
            button.innerHTML = '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10v7h7M17 10V3h-7M3 17 17 3"/></svg>';
            button.popoverTargetElement = menu;
            button.onclick = event => event.stopPropagation();
            bar.prepend(button);
        }
        new MutationObserver(mount).observe(gallery, { childList: true, subtree: true });
        mount();
    }

    function initialize() {
        setupInput();
        for (const id of ["img2img", "txt2img"]) setupGallery(id);
    }
    onUiLoaded(initialize);
    onAfterUiUpdate(initialize);
})();
