import { d as SButton, l as STabBar, o as SZoomControl } from "./spectra-ui-BRFudzhz.js";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { create } from "zustand";
//#region app/stores/browser.store.ts
var useBrowserStore = create((set, get) => {
	if (typeof window !== "undefined" && window.spectra) {
		window.spectra.browser.getTabs().then((initialTabs) => {
			set({ tabs: initialTabs });
			const active = initialTabs.find((t) => t.zoomLevel !== void 0);
			if (active) set({
				activeTabId: active.id,
				urlInput: active.url
			});
		});
		window.spectra?.browser?.onTabsUpdated((updatedTabs) => {
			set({ tabs: updatedTabs });
			const currentActiveId = get().activeTabId;
			const activeTab = updatedTabs.find((t) => t.id === currentActiveId);
			if (activeTab) set({ urlInput: activeTab.url });
		});
	}
	return {
		tabs: [],
		activeTabId: null,
		urlInput: "",
		isHighlightMode: false,
		setTabs: (tabs) => set({ tabs }),
		setActiveTabId: (activeTabId) => {
			set({ activeTabId });
			const activeTab = get().tabs.find((t) => t.id === activeTabId);
			if (activeTab) set({ urlInput: activeTab.url });
		},
		setUrlInput: (urlInput) => set({ urlInput }),
		toggleHighlightMode: () => set((state) => ({ isHighlightMode: !state.isHighlightMode })),
		initBrowser: async () => {
			const initialTabs = await window.spectra.browser.getTabs();
			set({ tabs: initialTabs });
			if (initialTabs.length > 0 && !get().activeTabId) set({
				activeTabId: initialTabs[0].id,
				urlInput: initialTabs[0].url
			});
		},
		navigate: async (url) => {
			set({ urlInput: url });
			await window.spectra.browser.navigate(url);
		},
		newTab: async (url) => {
			const tabId = await window.spectra.browser.newTab(url);
			set({
				activeTabId: tabId,
				urlInput: url || ""
			});
			return tabId;
		},
		closeTab: async (id) => {
			await window.spectra.browser.closeTab(id);
		},
		switchTab: async (id) => {
			set({ activeTabId: id });
			await window.spectra.browser.switchTab(id);
			const activeTab = get().tabs.find((t) => t.id === id);
			if (activeTab) set({ urlInput: activeTab.url });
		},
		setZoom: async (level) => {
			await window.spectra.browser.zoom(level);
		},
		highlight: async (selector, category) => {
			await window.spectra.browser.highlight(selector, category);
		},
		clearHighlights: async () => {
			await window.spectra.browser.clearHighlights();
		}
	};
});
//#endregion
//#region app/routes/browser.tsx?tsr-split=component
function BrowserPanel() {
	const canvasRef = useRef(null);
	const urlInputRef = useRef(null);
	const { tabs, activeTabId, urlInput, setUrlInput, switchTab, closeTab, newTab, navigate, setZoom, isHighlightMode, toggleHighlightMode } = useBrowserStore();
	const [fps, setFps] = useState(0);
	const [zoomLevel, setZoomLevel] = useState(1);
	const frameCountRef = useRef(0);
	const lastFpsTimeRef = useRef(Date.now());
	const selectionRef = useRef(null);
	const [selection, setSelection] = useState(null);
	useEffect(() => {
		const spectra = window.spectra;
		if (!spectra) return;
		const cleanup = spectra.browser.onFrame((frameBuffer) => {
			const canvas = canvasRef.current;
			if (!canvas) return;
			const ctx = canvas.getContext("2d");
			if (!ctx) return;
			const blob = new Blob([frameBuffer], { type: "image/jpeg" });
			createImageBitmap(blob).then((bitmap) => {
				canvas.width = bitmap.width;
				canvas.height = bitmap.height;
				ctx.drawImage(bitmap, 0, 0);
				bitmap.close();
				frameCountRef.current++;
				const now = Date.now();
				if (now - lastFpsTimeRef.current >= 1e3) {
					setFps(frameCountRef.current);
					frameCountRef.current = 0;
					lastFpsTimeRef.current = now;
				}
			});
		});
		const tabsCleanup = spectra.browser.onTabsUpdated((updatedTabs) => {
			useBrowserStore.getState().setTabs(updatedTabs);
		});
		spectra.browser.getTabs().then((initialTabs) => {
			useBrowserStore.getState().setTabs(initialTabs);
		});
		return () => {
			cleanup();
			tabsCleanup();
		};
	}, []);
	useEffect(() => {
		const onKey = (e) => {
			const isCmdOrCtrl = e.metaKey || e.ctrlKey;
			if (isCmdOrCtrl && e.key === "l") {
				e.preventDefault();
				urlInputRef.current?.select();
			} else if (isCmdOrCtrl && e.key === "r") {
				e.preventDefault();
				if (urlInput) navigate(urlInput);
			} else if (isCmdOrCtrl && e.key === "=") {
				const newZoom = Math.min(4, zoomLevel + .1);
				setZoomLevel(newZoom);
				setZoom(newZoom);
			} else if (isCmdOrCtrl && e.key === "-") {
				const newZoom = Math.max(.1, zoomLevel - .1);
				setZoomLevel(newZoom);
				setZoom(newZoom);
			} else if (isCmdOrCtrl && e.key === "0") {
				setZoomLevel(1);
				setZoom(1);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [urlInput, zoomLevel]);
	const handleUrlSubmit = (e) => {
		e.preventDefault();
		navigate(urlInput);
	};
	const handleCanvasMouseDown = (e) => {
		if (!isHighlightMode) return;
		const rect = canvasRef.current.getBoundingClientRect();
		selectionRef.current = {
			startX: e.clientX - rect.left,
			startY: e.clientY - rect.top
		};
	};
	const handleCanvasMouseMove = (e) => {
		if (!isHighlightMode || !selectionRef.current) return;
		const rect = canvasRef.current.getBoundingClientRect();
		setSelection({
			x: Math.min(selectionRef.current.startX, e.clientX - rect.left),
			y: Math.min(selectionRef.current.startY, e.clientY - rect.top),
			w: Math.abs(e.clientX - rect.left - selectionRef.current.startX),
			h: Math.abs(e.clientY - rect.top - selectionRef.current.startY)
		});
	};
	const handleCanvasMouseUp = async (e) => {
		if (!isHighlightMode || !selectionRef.current || !selection) return;
		selectionRef.current = null;
		const spectra = window.spectra;
		if (spectra) {
			const shot = await spectra.browser.screenshot({
				x: Math.round(selection.x),
				y: Math.round(selection.y),
				width: Math.round(selection.w),
				height: Math.round(selection.h)
			});
			console.log("Region captured:", shot.substring(0, 50));
		}
		setSelection(null);
	};
	const handleZoomChange = (z) => {
		setZoomLevel(z);
		setZoom(z);
	};
	return /* @__PURE__ */ jsxs("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			height: "100%",
			width: "100%"
		},
		children: [
			/* @__PURE__ */ jsx(STabBar, {
				tabs: tabs.map((t) => ({
					id: t.id,
					url: t.url,
					title: t.title || "New Tab",
					favicon: t.favicon || ""
				})),
				activeId: activeTabId,
				onTabChange: switchTab,
				onTabClose: closeTab,
				onNewTab: () => newTab("about:blank"),
				onReorder: (reordered) => {
					const mapped = reordered.map((item) => {
						const original = tabs.find((t) => t.id === item.id);
						return {
							...item,
							zoomLevel: original ? original.zoomLevel : 1
						};
					});
					useBrowserStore.getState().setTabs(mapped);
				}
			}),
			/* @__PURE__ */ jsxs("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "var(--space-2)",
					padding: "0 var(--space-4)",
					height: "42px",
					background: "var(--void-200)",
					borderBottom: "1px solid var(--border-subtle)",
					flexShrink: 0
				},
				children: [
					/* @__PURE__ */ jsxs("div", {
						style: {
							display: "flex",
							gap: "var(--space-1)"
						},
						children: [
							/* @__PURE__ */ jsx(SButton, {
								variant: "ghost",
								size: "sm",
								style: {
									borderRadius: "50%",
									width: "28px",
									height: "28px",
									padding: 0
								},
								onClick: () => window.history.back(),
								children: "←"
							}),
							/* @__PURE__ */ jsx(SButton, {
								variant: "ghost",
								size: "sm",
								style: {
									borderRadius: "50%",
									width: "28px",
									height: "28px",
									padding: 0
								},
								onClick: () => window.history.forward(),
								children: "→"
							}),
							/* @__PURE__ */ jsx(SButton, {
								variant: "ghost",
								size: "sm",
								style: {
									borderRadius: "50%",
									width: "28px",
									height: "28px",
									padding: 0
								},
								onClick: () => navigate(urlInput),
								children: "↺"
							})
						]
					}),
					/* @__PURE__ */ jsx("form", {
						onSubmit: handleUrlSubmit,
						style: { flexGrow: 1 },
						children: /* @__PURE__ */ jsx("input", {
							ref: urlInputRef,
							type: "text",
							value: urlInput,
							onChange: (e) => setUrlInput(e.target.value),
							placeholder: "Enter URL or search...",
							style: {
								width: "100%",
								height: "28px",
								background: "var(--void-400)",
								border: "1px solid var(--border-default)",
								borderRadius: "var(--border-radius-xl)",
								color: "var(--text-primary)",
								fontFamily: "var(--font-mono)",
								fontSize: "12px",
								padding: "0 var(--space-4)",
								outline: "none",
								transition: "border-color var(--duration-base) var(--ease-smooth)"
							},
							onFocus: (e) => {
								e.target.style.borderColor = "var(--border-active)";
							},
							onBlur: (e) => {
								e.target.style.borderColor = "var(--border-default)";
							}
						})
					}),
					/* @__PURE__ */ jsx(SZoomControl, {
						zoom: zoomLevel,
						onChange: handleZoomChange
					}),
					/* @__PURE__ */ jsx(SButton, {
						variant: isHighlightMode ? "secondary" : "ghost",
						size: "sm",
						onClick: toggleHighlightMode,
						style: { fontSize: "11px" },
						children: isHighlightMode ? "✦ Extract ON" : "✦ Extract"
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				style: {
					flexGrow: 1,
					overflow: "hidden",
					position: "relative",
					background: "var(--void-000)",
					cursor: isHighlightMode ? "crosshair" : "default"
				},
				children: [
					/* @__PURE__ */ jsx("canvas", {
						ref: canvasRef,
						style: {
							display: "block",
							maxWidth: "100%",
							maxHeight: "100%",
							margin: "0 auto",
							transformOrigin: "top left"
						},
						onMouseDown: handleCanvasMouseDown,
						onMouseMove: handleCanvasMouseMove,
						onMouseUp: handleCanvasMouseUp
					}),
					isHighlightMode && selection && /* @__PURE__ */ jsx("div", { style: {
						position: "absolute",
						left: selection.x,
						top: selection.y,
						width: selection.w,
						height: selection.h,
						border: "2px solid var(--spectra-secondary)",
						background: "rgba(0, 212, 255, 0.08)",
						boxShadow: "0 0 15px rgba(0, 212, 255, 0.3)",
						pointerEvents: "none"
					} }),
					tabs.length === 0 && /* @__PURE__ */ jsxs("div", {
						style: {
							position: "absolute",
							inset: 0,
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							justifyContent: "center",
							gap: "var(--space-4)",
							color: "var(--text-muted)"
						},
						children: [
							/* @__PURE__ */ jsx("div", {
								style: { fontSize: "40px" },
								children: "🌐"
							}),
							/* @__PURE__ */ jsx("p", {
								style: { fontSize: "14px" },
								children: "No browser session active"
							}),
							/* @__PURE__ */ jsx(SButton, {
								variant: "primary",
								size: "sm",
								onClick: () => newTab("https://www.google.com"),
								children: "Open Browser"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				style: {
					height: "22px",
					background: "var(--void-100)",
					borderTop: "1px solid var(--border-subtle)",
					display: "flex",
					alignItems: "center",
					padding: "0 var(--space-4)",
					gap: "var(--space-6)",
					fontSize: "9px",
					color: "var(--text-muted)",
					fontFamily: "var(--font-mono)"
				},
				children: [
					/* @__PURE__ */ jsxs("span", { children: [
						/* @__PURE__ */ jsx("span", {
							style: { color: "var(--spectra-primary)" },
							children: "◉"
						}),
						" ",
						tabs.length > 0 ? "Connected" : "Idle"
					] }),
					/* @__PURE__ */ jsxs("span", { children: [fps, " fps"] }),
					/* @__PURE__ */ jsxs("span", { children: [
						"Zoom: ",
						Math.round(zoomLevel * 100),
						"%"
					] }),
					isHighlightMode && /* @__PURE__ */ jsx("span", {
						style: { color: "var(--spectra-secondary)" },
						children: "✦ Highlight Mode Active"
					}),
					/* @__PURE__ */ jsx("span", { style: { flexGrow: 1 } }),
					/* @__PURE__ */ jsxs("span", { children: [tabs.length, " tabs open"] })
				]
			})
		]
	});
}
//#endregion
export { BrowserPanel as component };
