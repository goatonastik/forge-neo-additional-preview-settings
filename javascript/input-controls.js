(() => {
    "use strict";

    const canvases = new WeakMap();
    let hooked = false;
    let zHeld = false;

    // Forge constructs each editor without exposing an instance registry.
    // Track the native editor so zoom keeps brush and image coordinates aligned.
    function trackEditors() {
        if (hooked || typeof ForgeCanvas === "undefined") return;
        const draw = ForgeCanvas.prototype.drawImage;
        if (typeof draw !== "function") return;
        ForgeCanvas.prototype.drawImage = function (...args) {
            const node = document.getElementById("container_" + this.uuid);
            if (node && canvases.get(node) !== this) canvases.set(node, this);
            return draw.apply(this, args);
        };
        hooked = true;
    }

    document.addEventListener("keydown", e => {
        if (e.code === "KeyZ" && !e.repeat && !e.ctrlKey && !e.metaKey &&
            !e.target.closest("textarea,input,[contenteditable=true]")) zHeld = true;
    });
    document.addEventListener("keyup", e => { if (e.code === "KeyZ") zHeld = false; });
    window.addEventListener("blur", () => { zHeld = false; });

    function wheel(e) {
        const node = e.target.closest(".forge-container");
        if (!node) return;
        const editor = canvases.get(node);
        const binding = opts.npc_zoom || "Forge default";
        if (editor?._held_W || editor?._held_A || editor?._held_S) return;
        if (binding === "Forge default") return;
        e.stopPropagation();
        if (!editor?.img || !e.deltaY || e.metaKey || e.shiftKey) return;
        const match = e.ctrlKey ? "Ctrl + wheel" : e.altKey ? "Alt + wheel" : zHeld ? "Z + wheel" : "Wheel";
        if (binding !== match || e.currentTarget.classList.contains("npc-concealed")) return;
        const old = editor.imgScale;
        if (!(old > 0 && Number.isFinite(old))) return;
        e.preventDefault();
        const rect = node.getBoundingClientRect();
        const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rect.height : 1);
        const factor = Math.exp(Math.max(-1, Math.min(1, -delta / 600)));
        editor.imgScale = Math.min(100, Math.max(0.001, old * factor));
        for (const [key, point] of [["imgX", e.clientX - rect.left], ["imgY", e.clientY - rect.top]]) {
            editor[key] = point + (editor[key] - point) * editor.imgScale / old;
        }
        editor.drawImage();
        const brush = node.querySelector(".forge-scribble-indicator");
        if (brush && !editor.no_scribbles && !editor.scribbleWidthConsistent) {
            const diameter = editor.scribbleWidth * 4 * editor.imgScale;
            brush.style.width = brush.style.height = diameter + "px";
            brush.style.left = e.clientX - rect.left - diameter / 2 + "px";
            brush.style.top = e.clientY - rect.top - diameter / 2 + "px";
        }
    }

    function eye(host, target, enabled, label) {
        let button = host.querySelector(":scope > .npc-eye");
        if (!enabled) {
            button?.npcAbort?.abort();
            button?.remove();
            target.classList.remove("npc-revealed");
            target.classList.remove("npc-concealed");
            return;
        }
        if (button) return;
        button = document.createElement("button");
        button.type = "button";
        button.className = "npc-eye";
        button.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="npc-cross" d="M4 4L20 20M4 20L20 4"/></svg>';
        function update() {
            const hidden = target.classList.contains("npc-concealed");
            button.title = (hidden ? "Show " : "Hide ") + label + " images";
            button.setAttribute("aria-label", button.title);
            button.setAttribute("aria-pressed", String(hidden));
        }
        let revealing = false;
        function reveal() {
            if (!opts.npc_hold || !target.classList.contains("npc-concealed")) return;
            revealing = true;
            target.classList.add("npc-revealed");
        }
        function hide() {
            if (!revealing) return;
            revealing = false;
            target.classList.remove("npc-revealed");
        }
        button.onpointerdown = e => {
            if (e.button !== 0) return;
            reveal();
            if (revealing) button.setPointerCapture(e.pointerId);
        };
        button.onpointerup = button.onpointercancel = button.onlostpointercapture = button.onblur = hide;
        button.onkeydown = e => {
            if (opts.npc_hold && [" ", "Enter"].includes(e.key) && target.classList.contains("npc-concealed")) {
                e.preventDefault();
                reveal();
            }
        };
        button.onkeyup = hide;
        button.onclick = e => {
            if (opts.npc_hold && target.classList.contains("npc-concealed")) return;
            e.stopPropagation();
            target.classList.toggle("npc-concealed");
            update();
            target.dispatchEvent(new Event("npc-eye-change"));

        };
        button.npcAbort = new AbortController();
        target.addEventListener("npc-eye-refresh", update, {signal: button.npcAbort?.signal});
        update();
        host.append(button);
    }

    function input(modes) {
        let bar = modes.querySelector(":scope > .npc-input-bar");
        if (!bar) {
            // Keep the original tab navigation first. Forge indexes its buttons by position.
            bar = document.createElement("div");
            bar.className = "npc-input-bar";
            bar.innerHTML = '<button class="npc-fold" type="button" aria-controls="mode_img2img" aria-label="Toggle input image"></button><label title="Input preview size">⋯<select aria-label="Input preview size"><option>Open</option><option>Minimized</option><option>Minimal</option><option>Custom</option></select></label>';
            modes.append(bar);
            const toggle = bar.querySelector("button");
            const select = bar.querySelector("select");
            select.onchange = () => {
                const mode = select.value;
                // Leaving a fixed-position editor inside a collapsed tab traps its controls.
                for (const node of modes.querySelectorAll(".forge-container")) {
                    const editor = canvases.get(node);
                    if (editor?.maximized) editor.minimize();
                }
                if (mode !== "Minimized") bar.dataset.restore = mode;
                modes.dataset.npcMode = mode;
                modes.dispatchEvent(new Event("npc-mode"));
                modes.classList.toggle("npc-folded", mode === "Minimized");
                toggle.setAttribute("aria-expanded", String(mode !== "Minimized"));
                toggle.title = mode === "Minimized" ? "Expand input image" : "Minimize input image";
            };
            toggle.onclick = () => {
                select.value = select.value === "Minimized" ? bar.dataset.restore || "Open" : "Minimized";
                select.onchange();
            };
            modes.addEventListener("wheel", wheel, { capture: true, passive: false });
        }
        const preferred = opts.npc_input_mode || "Open";
        if (bar.dataset.preferred !== preferred) {
            bar.dataset.preferred = preferred;
            const select = bar.querySelector("select");
            select.value = preferred;
            select.onchange();
        }
        for (const axis of ["x", "y"]) {
            const value = Number(opts["npc_input_" + axis]) || (axis === "x" ? 512 : 320);
            modes.style.setProperty("--npc-" + axis, Math.max(64, value) + "px");
        }
        eye(bar, modes, opts.npc_input_eye, "input");
    }

    function initialize() {
        trackEditors();
        const root = gradioApp();
        const modes = root.querySelector("#mode_img2img");
        if (modes) input(modes);
        for (const id of ["img2img", "txt2img"]) {
            const gallery = root.querySelector("#" + id + "_gallery");
            if (gallery) eye(gallery, gallery, opts.npc_output_eye, "output");
        }
    }
    onUiLoaded(initialize);
    onOptionsChanged(initialize);
    onAfterUiUpdate(initialize);
})();
