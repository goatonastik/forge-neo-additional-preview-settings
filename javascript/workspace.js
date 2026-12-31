(() => {
    "use strict";
    const $ = (s, host = document) => host.querySelector(s);
    const make = (parent, cls, html = "") => {
        const div = document.createElement("div");
        div.className = cls;
        div.innerHTML = html;
        parent.append(div);
        return div;
    };
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const visible = (node) => !!node?.getClientRects().length;
    const concealed = (node) => node?.matches(".npc-concealed:not(.npc-revealed)");
    const source = (img) => img?.getAttribute("src") || "";
    const setImage = (img, url) => {
        if (source(img) !== url) url ? (img.src = url) : img.removeAttribute("src");
    };
    const text = (el, value) => {
        if (el.textContent !== value) el.textContent = value;
    };
    function drag(el, start) {
        el.onpointerdown = (e) => {
            if (e.button || e.target.closest("button")) return;
            e.preventDefault();
            e.stopPropagation();
            const move = start(e);
            el.setPointerCapture(e.pointerId);
            el.onpointermove = (p) => move(p.clientX - e.clientX, p.clientY - e.clientY);
            el.onlostpointercapture = () => {
                el.onpointermove = null;
                save();
            };
        };
    }
    const key = "neo.preview.workspace.2";
    let saved = {};
    try {
        saved = JSON.parse(localStorage.getItem(key)) || {};
    } catch {}
    const layouts = new Map(saved.layouts || []);
    const panels = [];
    let input,
        select,
        badge,
        hover,
        timer,
        held = false,
        privacy = false,
        custom,
        restoring = false;
    const inputImage = () =>
        [...input.querySelectorAll(".forge-image,#img_inpaint_base img")].find(
            (i) => visible(i.closest(".tabitem")) && source(i),
        );
    function dimensions(el, img) {
        text(el, opts.npc_badges && img?.naturalWidth ? img.naturalWidth + " × " + img.naturalHeight : "");
    }
    function snapshot() {
        return {
            input: select.value,
            custom,
            hidden: input.classList.contains("npc-concealed"),
            outputs: Object.fromEntries(panels.map((p) => [p.id, p.read()])),
        };
    }
    function save() {
        if (restoring || !select) return;
        try {
            localStorage.setItem(
                key,
                JSON.stringify({ layouts: [...layouts], last: opts.npc_remember ? snapshot() : null }),
            );
        } catch {
            console.warn("Preview layout storage unavailable");
        }
    }
    function hide(node, value) {
        node.classList.toggle("npc-concealed", !!value);
        node.dispatchEvent(new Event("npc-eye-refresh"));
    }
    function choose(el, value) {
        if ([...el.options].some((o) => o.value === value)) {
            el.value = value;
            el.onchange();
        }
    }
    function restore(data) {
        if (!data) return;
        restoring = true;
        custom = data.custom;
        choose(select, data.input);
        hide(input, input.classList.contains("npc-concealed") || (opts.npc_input_eye && data.hidden));
        for (const p of panels) p.restore(data.outputs?.[p.id]);
        restoring = false;
        refresh();
        save();
    }
    function shrink(reason) {
        if ([reason, "Both"].includes(opts.npc_collapse) && select.value !== "Minimized")
            choose(select, opts.npc_shrink || "Minimal");
    }
    function clearHover() {
        clearTimeout(timer);
        hover?.removeAttribute("src");
    }
    function handles(node, resize) {
        for (const cls of ["npc-edge", "npc-corner"]) {
            const handle = make(node, cls);
            handle.title = "Drag to resize";
            drag(handle, () => {
                const { width, height } = node.getBoundingClientRect();
                return (x, y) => resize(Math.round(width + (cls === "npc-edge" ? 0 : x)), Math.round(height + y));
            });
        }
    }
    function setupInput() {
        badge = make(input, "npc-badge npc-input-dim");
        hover = document.createElement("img");
        hover.className = "npc-hover";
        document.body.append(hover);
        input.addEventListener("npc-mode", () => {
            clearHover();
            save();
        });
        input.addEventListener("npc-eye-change", () => {
            clearHover();
            save();
            refresh();
        });
        for (const node of input.querySelectorAll(".forge-container")) {
            handles(node, (x, y) => {
                custom = [clamp(x, 64, 16384), clamp(y, 64, 16384)];
                if (select.value !== "Custom") choose(select, "Custom");
                inputSize();
            });
            node.addEventListener("pointerenter", () => {
                if (!opts.npc_hover || select.value !== "Minimal") return;
                timer = setTimeout(() => {
                    if (concealed(input) || privacy || !node.matches(":hover")) return;
                    const box = node.getBoundingClientRect();
                    const size = Math.min(opts.npc_hover_size || 440, innerWidth - 20, innerHeight - 20);
                    Object.assign(hover.style, {
                        width: size + "px",
                        height: size + "px",
                        left: clamp(box.right + 6, 6, innerWidth - size - 6) + "px",
                        top: clamp(box.top, 6, innerHeight - size - 6) + "px",
                    });
                    setImage(hover, source(inputImage()));
                }, opts.npc_delay ?? 350);
            });
            node.addEventListener("pointerleave", clearHover);
        }
        const last = new WeakMap();
        input.addEventListener(
            "load",
            (e) => {
                if (!e.target.matches(".forge-image,#img_inpaint_base img")) return;
                const url = source(e.target);
                if (url && last.get(e.target) !== url && visible(e.target.closest(".tabitem"))) shrink("After upload");
                last.set(e.target, url);
                refresh();
            },
            true,
        );
        new MutationObserver(() => {
            if (concealed(input)) clearHover();
            refresh();
        }).observe(input, { attributes: true, attributeFilter: ["class"] });
    }
    function inputSize() {
        if (!custom) return;
        input.style.setProperty("--npc-x", clamp(+custom[0], 64, 16384) + "px");
        input.style.setProperty("--npc-y", clamp(+custom[1], 64, 16384) + "px");
    }
    function output(id) {
        const g = $("#" + id + "_gallery"),
            panel = $("#" + id + "_results_panel");
        if (!g || !panel) return;
        const row = g.closest(".resize-handle-row");
        const bar = make(
            panel,
            "npc-tools",
            `<select aria-label="Output mode"><option>Open</option><option>Minimized</option><option>Minimal</option><option>Custom</option><option>Fit</option></select>
    <button type="button">Float</button><button type="button">Pin</button>
    <select aria-label="Compare with"><option>Compare</option><option>Input</option><option>Previous</option><option>Pinned</option></select>
    <select aria-label="Layouts"><option>Layouts</option><option>Save as…</option><option>Delete…</option></select>`,
        );
        // Keep the menu outside the image button and out of the layout.
        const frame = g.parentElement;
        frame.classList.add("npc-frame");
        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "npc-more";
        trigger.title = "Output preview options";
        trigger.setAttribute("aria-label", trigger.title);
        trigger.textContent = "⋯";
        frame.append(trigger);
        const dimensionsLabel = make(g, "npc-badge npc-output-dim");
        bar.popover = "auto";
        bar.setAttribute("aria-label", trigger.title);
        bar.setAttribute("role", "group");
        trigger.popoverTargetElement = bar;
        function positionMenu() {
            if (!bar.matches(":popover-open")) return;
            const box = trigger.getBoundingClientRect();
            bar.style.left = clamp(box.left, 4, innerWidth - bar.offsetWidth - 4) + "px";
            bar.style.top = clamp(box.bottom + 4, 4, innerHeight - bar.offsetHeight - 4) + "px";
        }
        bar.addEventListener("toggle", positionMenu);
        bar.addEventListener("change", () => bar.hidePopover());
        bar.addEventListener("click", e => { if (e.target.closest("button")) bar.hidePopover(); });
        window.addEventListener("keydown", e => {
            if (e.key === "Escape" && bar.matches(":popover-open")) {
                e.preventDefault();
                e.stopImmediatePropagation();
                bar.hidePopover();
                trigger.focus();
            }
        }, true);
        const [mode, compare, preset] = bar.querySelectorAll("select");
        const [float, pin] = bar.querySelectorAll("button");
        const layer = make(g, "npc-layer", '<img draggable="false"><div><img draggable="false"></div><i></i>');
        const [after, before] = layer.querySelectorAll("img");
        const divider = $("i", layer);
        const pop = make(
            panel,
            "npc-pop",
            '<header>Preview <button type="button">Close</button></header><img draggable="false">',
        );
        const dock = make(panel, "npc-dock");
        const buttons = ["generate", "interrupt", "skip", "interrupting"].map((name) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = name[0].toUpperCase() + name.slice(1);
            btn.onclick = () => $("#" + id + "_" + name)?.click();
            dock.append(btn);
            return [btn, name];
        });
        let prior = "",
            pinned = "",
            running = false,
            size,
            outputKey,
            split = 50,
            zoom = 1,
            x = 0,
            y = 0,
            defaultMode;
        const current = () => $(".image-button img", g);
        const position = (a, b) => {
            pop.style.left = clamp(a, 0, innerWidth - pop.offsetWidth) + "px";
            pop.style.top = clamp(b, 0, innerHeight - pop.offsetHeight) + "px";
        };
        drag($("header", pop), () => {
            const box = pop.getBoundingClientRect();
            return (dx, dy) => position(box.left + dx, box.top + dy);
        });
        float.onclick = () => {
            pop.classList.toggle("active");
            refreshPanel();
        };
        $("button", pop).onclick = () => pop.classList.remove("active");
        pin.onclick = () => {
            pinned = pinned ? "" : source(current());
            if (!pinned && compare.value === "Pinned") compare.selectedIndex = 0;
            refreshPanel();
        };
        function transform() {
            before.parentNode.style.clipPath = "inset(0 " + (100 - (held ? 100 : split)) + "% 0 0)";
            divider.style.left = split + "%";
            after.style.transform = "translate(" + x + "px," + y + "px) scale(" + zoom + ")";
            before.style.transform = opts.npc_sync ? after.style.transform : "";
        }
        drag(divider, () => {
            const initial = split;
            return (dx) => {
                split = clamp(initial + (dx * 100) / layer.clientWidth, 1, 99);
                transform();
            };
        });
        drag(layer, (e) => {
            const a = x,
                b = y;
            return (dx, dy) => {
                x = a + dx;
                y = b + dy;
                transform();
            };
        });
        layer.onwheel = (e) => {
            e.preventDefault();
            zoom = clamp(zoom * Math.exp(-e.deltaY / 600), 1, 16);
            transform();
        };
        layer.ondblclick = () => {
            zoom = 1;
            x = y = 0;
            transform();
        };
        compare.onchange = () => {
            layer.ondblclick();
            refreshPanel();
        };
        mode.onchange = () => {
            refreshPanel();
            save();
        };
        g.addEventListener("npc-resized", () => choose(mode, "Open"));
        g.addEventListener("npc-eye-change", () => {
            save();
            refreshPanel();
        });
        handles(g, (w, h) => {
            size = [clamp(w, 200, 16384), clamp(h, 120, 16384)];
            mode.value = "Custom";
            refreshPanel();
        });
        function list() {
            preset.length = 3;
            for (const name of layouts.keys()) preset.add(new Option(name));
        }
        list();
        preset.onchange = () => {
            const index = preset.selectedIndex,
                name = preset.value;
            preset.selectedIndex = 0;
            if (index === 1) {
                const n = prompt("Name this layout")?.trim().slice(0, 64);
                if (n) layouts.set(n, snapshot());
            } else if (index === 2) layouts.delete(prompt("Exact layout name to delete"));
            else restore(layouts.get(name));
            panels.forEach((p) => p.list());
            save();
        };
        let fitHeight, fitWidth, fitViewport;
        function refreshPanel() {
            const img = current(),
                url = source(img);
            const tools = !!opts.npc_tools;
            trigger.hidden = !tools || g.classList.contains("hidden");
            if (trigger.hidden && bar.matches(":popover-open")) bar.hidePopover();
            positionMenu();
            if (defaultMode !== opts.npc_output_mode) {
                defaultMode = opts.npc_output_mode;
                mode.value = defaultMode || "Open";
            }
            const m = tools ? mode.value : "Open";
            g.dataset.npcOutput = m;
            frame.classList.toggle("npc-minimized", m === "Minimized" && !trigger.hidden);
            text(trigger, m === "Minimized" ? "▸ Output" : "⋯");
            const next = [opts.npc_output_x, opts.npc_output_y].join(",");
            if (outputKey && outputKey !== next) size = null;
            outputKey = next;
            const [w, h] = size || [opts.npc_output_x || 720, opts.npc_output_y || 600];
            g.style.setProperty("--npc-out-x", clamp(+w, 200, 16384) + "px");
            const fit = m === "Fit" || (opts.npc_fit && m === "Open");
            g.classList.toggle("npc-fit", !!fit);
            if (!fit || !visible(g)) fitHeight = null;
            if (fit && visible(g) && (!fitHeight || fitWidth !== row.clientWidth || fitViewport !== innerHeight)) {
                fitHeight = Math.max(180, innerHeight - Math.max(0, g.getBoundingClientRect().top) - 76);
                fitWidth = row.clientWidth;
                fitViewport = innerHeight;
            }
            g.style.setProperty("--npc-out-y", (fitHeight || clamp(+h, 120, 16384)) + "px");
            row.classList.toggle("npc-swap", !!opts.npc_swap && row.clientWidth >= 960);
            const handle = $(".resize-handle", row);
            if (handle && !handle.dataset.npcReady) {
                handle.dataset.npcReady = "1";
                handle.addEventListener(
                    "mousedown",
                    (e) => {
                        if (row.classList.contains("npc-swap")) e.stopImmediatePropagation();
                    },
                    true,
                );
                handle.addEventListener(
                    "touchstart",
                    (e) => {
                        if (row.classList.contains("npc-swap")) e.stopImmediatePropagation();
                    },
                    true,
                );
                handle.addEventListener("pointerdown", (e) => {
                    if (!row.classList.contains("npc-swap")) return;
                    e.stopPropagation();
                    e.preventDefault();
                    const start = panel.offsetWidth;
                    handle.setPointerCapture(e.pointerId);
                    handle.onpointermove = (p) =>
                        g.npcSize?.restore({
                            ...g.npcSize.read(),
                            width: clamp((100 * (start + p.clientX - e.clientX)) / row.clientWidth, 35, 75),
                        });
                    handle.onlostpointercapture = () => {
                        handle.onpointermove = null;
                    };
                });
            }
            dimensions(dimensionsLabel, img);
            const busy = !!$(".progressDiv", panel);
            if (busy && !running) {
                if (opts.npc_compare) prior = url;
                if (id === "img2img") shrink("On generation");
            }
            running = busy;
            if (!opts.npc_compare) {
                prior = pinned = "";
                compare.selectedIndex = 0;
            }
            const inputSrc = concealed(input) ? "" : source(inputImage());
            const refs = { Input: inputSrc, Previous: prior, Pinned: pinned };
            for (const o of [...compare.options].slice(1)) o.disabled = !refs[o.value];
            pin.hidden = !opts.npc_compare || !!opts.npc_hide_pin;
            pin.disabled = !pinned && !url;
            text(pin, pinned ? "Unpin" : "Pin");
            compare.hidden = !opts.npc_compare;
            float.hidden = !!opts.npc_hide_float;
            if (!tools || float.hidden) pop.classList.remove("active");
            const canShow = !concealed(g) && !privacy;
            const ref = compare.selectedIndex ? refs[compare.value] : inputSrc || pinned || prior;
            const show =
                canShow &&
                opts.npc_compare &&
                (held || compare.selectedIndex) &&
                url &&
                ref &&
                visible(img) &&
                !["Minimal", "Minimized"].includes(m);
            layer.classList.toggle("active", !!show);
            setImage(before, show ? ref : "");
            setImage(after, show ? url : "");
            if (show) {
                const box = img.getBoundingClientRect(),
                    base = g.getBoundingClientRect();
                Object.assign(layer.style, {
                    left: box.left - base.left + "px",
                    top: box.top - base.top + "px",
                    width: box.width + "px",
                    height: box.height + "px",
                });
                divider.hidden = held;
                transform();
            }
            if (pop.classList.contains("active")) {
                const box = pop.getBoundingClientRect();
                position(box.left, box.top);
                setImage(
                    $("img", pop),
                    canShow ? (!opts.npc_live && source($(".livePreview img:last-child", g))) || url : "",
                );
            } else setImage($("img", pop), "");
            const gen = $("#" + id + "_generate");
            dock.hidden = !opts.npc_sticky || !visible(gen) || gen.getBoundingClientRect().bottom > 0;
            if (!dock.hidden)
                for (const [btn, name] of buttons) {
                    const native = $("#" + id + "_" + name);
                    btn.hidden = name === "generate" ? busy : !visible(native);
                    btn.disabled = !!native?.disabled;
                }
            const thumb = opts.npc_thumb || 34;
            g.style.setProperty("--npc-thumb", thumb + "px");
            g.style.setProperty("--npc-count", opts.npc_count ? (thumb + 6) * opts.npc_count + "px" : "100%");
        }
        new MutationObserver(refreshPanel).observe(panel, { childList: true });
        new MutationObserver(refreshPanel).observe(g, { attributes: true, attributeFilter: ["class"] });
        g.addEventListener(
            "load",
            (e) => {
                if (e.target.matches(".image-button img,.livePreview img")) refreshPanel();
            },
            true,
        );
        new ResizeObserver(() => requestAnimationFrame(refreshPanel)).observe(g);
        refreshPanel();
        panels.push({
            id,
            list,
            refreshPanel,
            read: () => ({
                mode: mode.value,
                size,
                hidden: g.classList.contains("npc-concealed"),
                slider: g.npcSize?.read(),
            }),
            restore(data) {
                if (data) {
                    size = data.size;
                    g.npcSize?.restore(data.slider);
                    choose(mode, data.mode);
                    hide(g, g.classList.contains("npc-concealed") || (opts.npc_output_eye && data.hidden));
                }
            },
        });
    }
    function refresh() {
        if (!select) return;
        inputSize();
        dimensions(badge, inputImage());
        panels.forEach((p) => p.refreshPanel());
    }
    function transfer() {
        const box = $("#npc-transfer");
        if (!box || box.children.length) return;
        box.className = "npc-tools";
        box.innerHTML =
            '<button type="button">Export settings</button><button type="button">Import settings</button><input type="file" accept=".json" hidden><span></span>';
        const [out, load] = box.querySelectorAll("button"),
            file = $("input", box),
            message = $("span", box);
        const keys = () =>
            Object.keys(opts).filter(
                (k) => /^npc_[a-z_]+$/.test(k) && !k.startsWith("npc_heading_") && k !== "npc_transfer",
            );
        out.onclick = () => {
            const data = {
                version: 1,
                layouts: [...layouts],
                current: snapshot(),
                options: Object.fromEntries(keys().map((k) => [k, opts[k]])),
            };
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
            a.download = "forge-preview-settings.json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        };
        load.onclick = () => file.click();
        file.onchange = async () => {
            try {
                if (file.files[0].size > 500000) throw Error();
                const data = JSON.parse(await file.files[0].text());
                const pairOK = (v) =>
                    v == null ||
                    (Array.isArray(v) &&
                        v.length === 2 &&
                        v.every((x) => Number.isInteger(x) && x >= 64 && x <= 16384));
                const valid = (v) =>
                    v &&
                    typeof v.input === "string" &&
                    pairOK(v.custom) &&
                    v.outputs &&
                    Object.values(v.outputs || {}).every((o) => o && typeof o.mode === "string" && pairOK(o.size));
                if (
                    !data.options ||
                    typeof data.options !== "object" ||
                    data.version !== 1 ||
                    !valid(data.current) ||
                    !Array.isArray(data.layouts) ||
                    !data.layouts.every((pair) => Array.isArray(pair) && typeof pair[0] === "string" && valid(pair[1]))
                )
                    throw Error();
                const actions = [];
                for (const k of keys()) {
                    if (!Object.hasOwn(data.options, k)) continue;
                    const value = data.options[k];
                    if (typeof value !== typeof opts[k]) throw Error();
                    const controls = [...document.querySelectorAll("#setting_" + k + " input")];
                    const el = controls.find((c) => c.type !== "radio" || c.value === value);
                    if (!el) throw Error();
                    if (typeof value === "number") {
                        if (!Number.isInteger(value) || (el.min && value < +el.min) || (el.max && value > +el.max))
                            throw Error();
                        actions.push(() => {
                            el.value = value;
                            el.dispatchEvent(new Event("input", { bubbles: true }));
                        });
                    } else if (el.checked !== (value !== false)) actions.push(() => el.click());
                }
                actions.forEach((fn) => fn());
                for (const [name, v] of data.layouts) layouts.set(name, v);
                panels.forEach((p) => p.list());
                restore(data.current);
                text(message, "Layouts imported. Click Apply settings to save preferences.");
            } catch {
                text(message, "Could not import. Check the file and open the full settings page.");
            }
            file.value = "";
        };
    }
    function focusChange() {
        document.documentElement.classList.toggle(
            "npc-away",
            !!opts.npc_away && (!document.hasFocus() || document.hidden),
        );
        if (!document.hasFocus() || document.hidden) {
            held = false;
            clearHover();
            document.querySelectorAll(".npc-revealed").forEach((n) => n.classList.remove("npc-revealed"));
        }
        refresh();
    }
    let dimensionsKey;
    function configure() {
        const next = [opts.npc_input_x, opts.npc_input_y].join(",");
        if (dimensionsKey && dimensionsKey !== next) custom = null;
        dimensionsKey = next;
        for (const k of ["drag", "live", "thumb", "count", "hide_download", "hide_close", "hide_resize"]) {
            document.documentElement.classList.toggle("npc-" + k, !!opts["npc_" + k]);
        }
        if (!opts.npc_privacy_key || opts.npc_privacy_key === "Off") {
            privacy = false;
            document.documentElement.classList.remove("npc-private");
        }
        focusChange();
        transfer();
    }
    function setup() {
        if (select) return;
        input = $("#mode_img2img");
        select = $(".npc-input-bar select");
        if (!input || !select) return;
        restoring = true;
        setupInput();
        ["img2img", "txt2img"].forEach(output);
        restoring = false;
        configure();
        if (opts.npc_remember) restore(saved.last);
        window.addEventListener("keydown", (e) => {
            if (e.repeat || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.altKey && opts.npc_privacy_key === "Alt + " + e.key.toUpperCase()) {
                e.preventDefault();
                privacy = !privacy;
                document.documentElement.classList.toggle("npc-private", privacy);
                clearHover();
                refresh();
            } else if (
                !e.altKey &&
                !e.target.closest("input,textarea,select,[contenteditable=true]") &&
                e.key.toUpperCase() === opts.npc_compare_key &&
                opts.npc_compare
            ) {
                held = true;
                refresh();
            }
        });
        window.addEventListener("keyup", (e) => {
            if (held && e.key.toUpperCase() === opts.npc_compare_key) {
                held = false;
                refresh();
            }
        });
        window.addEventListener("blur", focusChange);
        window.addEventListener("focus", focusChange);
        document.addEventListener("visibilitychange", focusChange);
        window.addEventListener("resize", refresh);
        let frame;
        window.addEventListener(
            "scroll",
            () => {
                if (!frame)
                    frame = requestAnimationFrame(() => {
                        frame = null;
                        refresh();
                    });
            },
            { passive: true },
        );
    }
    onUiLoaded(setup);
    onOptionsChanged(() => {
        setup();
        configure();
    });
    onAfterUiUpdate(() => {
        setup();
        transfer();
        refresh();
    });
})();
