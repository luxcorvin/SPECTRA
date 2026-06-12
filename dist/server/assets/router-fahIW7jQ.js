import { n as SToastContainer, r as useToast, t as SCommandPalette } from "./spectra-ui-BRFudzhz.js";
import { useEffect, useRef, useState } from "react";
import { HeadContent, Link, Outlet, Scripts, createFileRoute, createRootRoute, createRouter, lazyRouteComponent, useRouterState } from "@tanstack/react-router";
import { jsx, jsxs } from "react/jsx-runtime";
//#region app/routes/__root.tsx
var Route$4 = createRootRoute({ component: RootComponent });
var VoidBackground = () => {
	const canvasRef = useRef(null);
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		let animationFrameId;
		let width = canvas.width = window.innerWidth;
		let height = canvas.height = window.innerHeight;
		const particles = [];
		const colors = [
			"#7B6CF6",
			"#00D4FF",
			"#FF6B9D",
			"#E8B84B",
			"#00E5A0"
		];
		for (let i = 0; i < 40; i++) particles.push({
			x: Math.random() * width,
			y: Math.random() * height,
			vx: (Math.random() - .5) * .15,
			vy: (Math.random() - .5) * .15,
			r: Math.random() * 2 + 1,
			color: colors[Math.floor(Math.random() * colors.length)]
		});
		const resize = () => {
			width = canvas.width = window.innerWidth;
			height = canvas.height = window.innerHeight;
		};
		window.addEventListener("resize", resize);
		const render = () => {
			ctx.clearRect(0, 0, width, height);
			ctx.fillStyle = "#04040A";
			ctx.fillRect(0, 0, width, height);
			particles.forEach((p) => {
				p.x += p.vx;
				p.y += p.vy;
				if (p.x < 0 || p.x > width) p.vx *= -1;
				if (p.y < 0 || p.y > height) p.vy *= -1;
				ctx.beginPath();
				ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
				ctx.fillStyle = p.color;
				ctx.globalAlpha = .12;
				ctx.fill();
			});
			animationFrameId = requestAnimationFrame(render);
		};
		render();
		return () => {
			cancelAnimationFrame(animationFrameId);
			window.removeEventListener("resize", resize);
		};
	}, []);
	return /* @__PURE__ */ jsx("canvas", {
		ref: canvasRef,
		style: {
			position: "fixed",
			top: 0,
			left: 0,
			width: "100vw",
			height: "100vh",
			zIndex: -1,
			pointerEvents: "none"
		}
	});
};
function RootComponent() {
	const [isPaletteOpen, setIsPaletteOpen] = useState(false);
	const activePath = useRouterState().location.pathname;
	const { addToast } = useToast();
	useEffect(() => {
		const handleKeyDown = (e) => {
			const isCmdOrCtrl = e.metaKey || e.ctrlKey;
			if (isCmdOrCtrl && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setIsPaletteOpen((prev) => !prev);
			} else if (isCmdOrCtrl && e.key.toLowerCase() === "t") {
				e.preventDefault();
				if (window.spectra?.browser) window.spectra.browser.newTab("about:blank").then(() => {
					addToast({
						title: "New Tab",
						message: "Created a blank browser tab.",
						variant: "info"
					});
				});
			} else if (isCmdOrCtrl && e.key.toLowerCase() === "w") {
				e.preventDefault();
				if (window.spectra?.browser) window.spectra.browser.getTabs().then((tabs) => {
					if (tabs.length > 0) {
						const activeTab = tabs[tabs.length - 1];
						window.spectra.browser.closeTab(activeTab.id);
					}
				});
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);
	const handleMinimize = () => window.spectra?.win?.minimize();
	const handleMaximize = () => window.spectra?.win?.maximize();
	const handleClose = () => window.spectra?.win?.close();
	return /* @__PURE__ */ jsxs("html", {
		lang: "en",
		children: [/* @__PURE__ */ jsx("head", { children: /* @__PURE__ */ jsx(HeadContent, {}) }), /* @__PURE__ */ jsxs("body", { children: [
			/* @__PURE__ */ jsx(VoidBackground, {}),
			/* @__PURE__ */ jsxs("div", {
				className: "noise-overlay-container",
				style: {
					display: "flex",
					flexDirection: "column",
					height: "100vh",
					width: "100vw"
				},
				children: [/* @__PURE__ */ jsxs("header", {
					className: "spectra-titlebar",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "spectra-titlebar-left",
							children: [/* @__PURE__ */ jsxs("svg", {
								className: "spectra-titlebar-logo",
								viewBox: "0 0 24 24",
								fill: "none",
								children: [/* @__PURE__ */ jsx("polygon", {
									points: "12,3 2,21 22,21",
									stroke: "var(--spectra-primary)",
									strokeWidth: "2",
									strokeLinejoin: "miter"
								}), /* @__PURE__ */ jsx("line", {
									x1: "12",
									y1: "3",
									x2: "12",
									y2: "21",
									stroke: "var(--spectra-secondary)",
									strokeWidth: "1.5"
								})]
							}), /* @__PURE__ */ jsx("h1", {
								className: "spectra-titlebar-title",
								children: "SPECTRA"
							})]
						}),
						/* @__PURE__ */ jsx("div", { className: "spectra-titlebar-center" }),
						/* @__PURE__ */ jsxs("div", {
							className: "spectra-titlebar-right",
							children: [
								/* @__PURE__ */ jsx("button", {
									className: "spectra-win-btn",
									onClick: handleMinimize,
									title: "Minimize",
									children: "─"
								}),
								/* @__PURE__ */ jsx("button", {
									className: "spectra-win-btn",
									onClick: handleMaximize,
									title: "Maximize",
									children: "⬜"
								}),
								/* @__PURE__ */ jsx("button", {
									className: "spectra-win-btn",
									"data-action": "close",
									onClick: handleClose,
									title: "Close",
									children: "✕"
								})
							]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "spectra-app-shell",
					children: [/* @__PURE__ */ jsxs("aside", {
						className: "spectra-sidebar",
						children: [
							/* @__PURE__ */ jsx(Link, {
								to: "/",
								children: /* @__PURE__ */ jsx("button", {
									className: "spectra-sidebar-btn",
									"data-active": activePath === "/" ? "true" : "false",
									title: "Agent Dashboard",
									children: "🧠"
								})
							}),
							/* @__PURE__ */ jsx(Link, {
								to: "/browser",
								children: /* @__PURE__ */ jsx("button", {
									className: "spectra-sidebar-btn",
									"data-active": activePath === "/browser" ? "true" : "false",
									title: "Browser Viewport",
									children: "🌐"
								})
							}),
							/* @__PURE__ */ jsx(Link, {
								to: "/studio",
								children: /* @__PURE__ */ jsx("button", {
									className: "spectra-sidebar-btn",
									"data-active": activePath === "/studio" ? "true" : "false",
									title: "Video Studio",
									children: "🎬"
								})
							}),
							/* @__PURE__ */ jsx("div", { style: { flexGrow: 1 } }),
							/* @__PURE__ */ jsx(Link, {
								to: "/settings",
								children: /* @__PURE__ */ jsx("button", {
									className: "spectra-sidebar-btn",
									"data-active": activePath === "/settings" ? "true" : "false",
									title: "App Configurations",
									children: "⚙️"
								})
							})
						]
					}), /* @__PURE__ */ jsx("main", {
						className: "spectra-main-content",
						children: /* @__PURE__ */ jsx(Outlet, {})
					})]
				})]
			}),
			/* @__PURE__ */ jsx(SToastContainer, {}),
			/* @__PURE__ */ jsx(SCommandPalette, {
				isOpen: isPaletteOpen,
				onClose: () => setIsPaletteOpen(false)
			}),
			/* @__PURE__ */ jsx(Scripts, {})
		] })]
	});
}
//#endregion
//#region app/routes/studio.tsx
var $$splitComponentImporter$3 = () => import("./studio-YKdJ3Wsa.js");
var Route$3 = createFileRoute("/studio")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
//#endregion
//#region app/routes/settings.tsx
var $$splitComponentImporter$2 = () => import("./settings-BUWzel4c.js");
var Route$2 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
//#endregion
//#region app/routes/browser.tsx
var $$splitComponentImporter$1 = () => import("./browser-CAL_Nh3f.js");
var Route$1 = createFileRoute("/browser")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
//#endregion
//#region app/routes/index.tsx
var $$splitComponentImporter = () => import("./routes-DCwmS-vJ.js");
var Route = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
//#endregion
//#region app/routeTree.gen.ts
var StudioRoute = Route$3.update({
	id: "/studio",
	path: "/studio",
	getParentRoute: () => Route$4
});
var SettingsRoute = Route$2.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => Route$4
});
var BrowserRoute = Route$1.update({
	id: "/browser",
	path: "/browser",
	getParentRoute: () => Route$4
});
var rootRouteChildren = {
	IndexRoute: Route.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$4
	}),
	BrowserRoute,
	SettingsRoute,
	StudioRoute
};
var routeTree = Route$4._addFileChildren(rootRouteChildren)._addFileTypes();
//#endregion
//#region app/router.tsx
function getRouter() {
	return createRouter({
		routeTree,
		scrollRestoration: true,
		defaultPreload: "intent"
	});
}
//#endregion
export { getRouter };
