import { d as SButton, r as useToast, u as SPanel } from "./spectra-ui-BRFudzhz.js";
import { useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion } from "framer-motion";
//#region app/routes/settings.tsx?tsr-split=component
function SettingsPanel() {
	const [activeTab, setActiveTab] = useState("ai");
	const { addToast } = useToast();
	const [openaiKey, setOpenaiKey] = useState("");
	const [anthropicKey, setAnthropicKey] = useState("");
	const [geminiKey, setGeminiKey] = useState("");
	const [activeProvider, setActiveProvider] = useState("openai");
	const [searchEngine, setSearchEngine] = useState("Google");
	const [userAgent, setUserAgent] = useState("Default");
	const [defaultRes, setDefaultRes] = useState("1080p");
	const [defaultFps, setDefaultFps] = useState("30");
	const [outputFolder, setOutputFolder] = useState("~/Videos");
	const [maxSteps, setMaxSteps] = useState("10");
	const [timeout, setTimeout_] = useState("60");
	useEffect(() => {
		const spectra = window.spectra;
		if (!spectra) return;
		const load = async () => {
			try {
				setOpenaiKey(await spectra.db?.getSetting?.("OPENAI_API_KEY", "") ?? "");
				setAnthropicKey(await spectra.db?.getSetting?.("ANTHROPIC_API_KEY", "") ?? "");
				setGeminiKey(await spectra.db?.getSetting?.("GEMINI_API_KEY", "") ?? "");
				setActiveProvider(await spectra.db?.getSetting?.("ACTIVE_PROVIDER", "openai") ?? "openai");
			} catch {}
		};
		load();
	}, []);
	const saveSettings = async () => {
		const spectra = window.spectra;
		if (spectra?.db?.setSetting) {
			await spectra.db.setSetting("OPENAI_API_KEY", openaiKey);
			await spectra.db.setSetting("ANTHROPIC_API_KEY", anthropicKey);
			await spectra.db.setSetting("GEMINI_API_KEY", geminiKey);
			await spectra.db.setSetting("ACTIVE_PROVIDER", activeProvider);
		}
		addToast({
			title: "Settings Saved",
			message: "Your configuration has been persisted.",
			variant: "success"
		});
	};
	return /* @__PURE__ */ jsxs("div", {
		style: {
			display: "flex",
			height: "100%"
		},
		children: [/* @__PURE__ */ jsx("div", {
			style: {
				width: "200px",
				background: "var(--void-100)",
				borderRight: "1px solid var(--border-subtle)",
				padding: "var(--space-4) 0",
				display: "flex",
				flexDirection: "column",
				gap: "var(--space-1)"
			},
			children: [
				{
					id: "ai",
					label: "AI Providers",
					icon: "🧠"
				},
				{
					id: "browser",
					label: "Browser",
					icon: "🌐"
				},
				{
					id: "video",
					label: "Video",
					icon: "🎬"
				},
				{
					id: "agent",
					label: "Agent",
					icon: "⚡"
				},
				{
					id: "shortcuts",
					label: "Shortcuts",
					icon: "⌨️"
				},
				{
					id: "about",
					label: "About",
					icon: "ℹ️"
				}
			].map((tab) => /* @__PURE__ */ jsxs("button", {
				onClick: () => setActiveTab(tab.id),
				style: {
					display: "flex",
					alignItems: "center",
					gap: "var(--space-3)",
					padding: "var(--space-3) var(--space-4)",
					background: "transparent",
					border: "none",
					cursor: "pointer",
					textAlign: "left",
					color: activeTab === tab.id ? "var(--text-primary)" : "var(--text-secondary)",
					borderLeft: `2px solid ${activeTab === tab.id ? "var(--spectra-primary)" : "transparent"}`,
					transition: "all var(--duration-fast) var(--ease-smooth)",
					fontFamily: "var(--font-body)",
					fontSize: "13px"
				},
				children: [/* @__PURE__ */ jsx("span", { children: tab.icon }), /* @__PURE__ */ jsx("span", { children: tab.label })]
			}, tab.id))
		}), /* @__PURE__ */ jsx("div", {
			style: {
				flexGrow: 1,
				overflowY: "auto",
				padding: "var(--space-8)"
			},
			children: /* @__PURE__ */ jsx(AnimatePresence, {
				mode: "wait",
				children: /* @__PURE__ */ jsxs(motion.div, {
					initial: {
						opacity: 0,
						x: 15
					},
					animate: {
						opacity: 1,
						x: 0
					},
					exit: {
						opacity: 0,
						x: -15
					},
					transition: { duration: .2 },
					children: [
						activeTab === "ai" && /* @__PURE__ */ jsxs("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "var(--space-6)"
							},
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
									style: {
										fontSize: "18px",
										marginBottom: "var(--space-2)"
									},
									children: "AI Providers"
								}), /* @__PURE__ */ jsx("p", {
									style: {
										color: "var(--text-secondary)",
										fontSize: "13px",
										marginBottom: "var(--space-6)"
									},
									children: "Configure API keys to enable direct AI calls. Without keys, SPECTRA runs in Simulation Mode."
								})] }),
								[
									{
										label: "OpenAI API Key",
										value: openaiKey,
										setter: setOpenaiKey,
										id: "openai",
										hint: "sk-..."
									},
									{
										label: "Anthropic API Key",
										value: anthropicKey,
										setter: setAnthropicKey,
										id: "anthropic",
										hint: "sk-ant-..."
									},
									{
										label: "Google Gemini API Key",
										value: geminiKey,
										setter: setGeminiKey,
										id: "gemini",
										hint: "AIza..."
									}
								].map((provider) => /* @__PURE__ */ jsxs(SPanel, {
									style: { padding: "var(--space-5)" },
									children: [
										/* @__PURE__ */ jsxs("div", {
											style: {
												display: "flex",
												justifyContent: "space-between",
												alignItems: "center",
												marginBottom: "var(--space-4)"
											},
											children: [/* @__PURE__ */ jsx("span", {
												style: {
													fontSize: "14px",
													fontWeight: 700
												},
												children: provider.label
											}), /* @__PURE__ */ jsxs("div", {
												style: {
													display: "flex",
													alignItems: "center",
													gap: "var(--space-2)"
												},
												children: [/* @__PURE__ */ jsx("span", {
													style: {
														fontSize: "10px",
														color: "var(--text-muted)"
													},
													children: "Active Provider"
												}), /* @__PURE__ */ jsx("button", {
													onClick: () => setActiveProvider(provider.id),
													style: {
														width: "36px",
														height: "20px",
														borderRadius: "10px",
														background: activeProvider === provider.id ? "var(--spectra-primary)" : "var(--void-500)",
														border: "none",
														cursor: "pointer",
														transition: "background var(--duration-base)",
														position: "relative"
													},
													children: /* @__PURE__ */ jsx("div", { style: {
														width: "14px",
														height: "14px",
														borderRadius: "50%",
														background: "#fff",
														position: "absolute",
														top: "3px",
														left: activeProvider === provider.id ? "19px" : "3px",
														transition: "left var(--duration-base) var(--ease-smooth)"
													} })
												})]
											})]
										}),
										/* @__PURE__ */ jsx("input", {
											type: "password",
											value: provider.value,
											onChange: (e) => provider.setter(e.target.value),
											placeholder: provider.hint,
											style: {
												width: "100%",
												height: "36px",
												background: "var(--void-000)",
												border: "1px solid var(--border-default)",
												borderRadius: "var(--border-radius-md)",
												color: "var(--text-primary)",
												fontFamily: "var(--font-mono)",
												fontSize: "12px",
												padding: "0 var(--space-4)",
												outline: "none"
											}
										}),
										provider.value && /* @__PURE__ */ jsx("span", {
											style: {
												fontSize: "11px",
												color: "var(--spectra-green)",
												marginTop: "var(--space-1)",
												display: "block"
											},
											children: "✓ Key configured — Direct API calls enabled"
										})
									]
								}, provider.id)),
								/* @__PURE__ */ jsx(SButton, {
									variant: "primary",
									size: "md",
									onClick: saveSettings,
									style: { alignSelf: "flex-start" },
									children: "Save Configuration"
								})
							]
						}),
						activeTab === "browser" && /* @__PURE__ */ jsxs("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "var(--space-5)"
							},
							children: [
								/* @__PURE__ */ jsx("h2", {
									style: { fontSize: "18px" },
									children: "Browser Settings"
								}),
								/* @__PURE__ */ jsxs(SPanel, {
									style: {
										padding: "var(--space-5)",
										display: "flex",
										flexDirection: "column",
										gap: "var(--space-4)"
									},
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										style: {
											fontSize: "12px",
											color: "var(--text-secondary)",
											display: "block",
											marginBottom: "var(--space-2)"
										},
										children: "Default Search Engine"
									}), /* @__PURE__ */ jsxs("select", {
										value: searchEngine,
										onChange: (e) => setSearchEngine(e.target.value),
										style: {
											background: "var(--void-400)",
											border: "1px solid var(--border-default)",
											borderRadius: "6px",
											color: "var(--text-primary)",
											padding: "var(--space-2) var(--space-3)",
											width: "200px",
											fontFamily: "var(--font-body)"
										},
										children: [
											/* @__PURE__ */ jsx("option", { children: "Google" }),
											/* @__PURE__ */ jsx("option", { children: "DuckDuckGo" }),
											/* @__PURE__ */ jsx("option", { children: "Bing" }),
											/* @__PURE__ */ jsx("option", { children: "Brave Search" })
										]
									})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										style: {
											fontSize: "12px",
											color: "var(--text-secondary)",
											display: "block",
											marginBottom: "var(--space-2)"
										},
										children: "User Agent"
									}), /* @__PURE__ */ jsxs("select", {
										value: userAgent,
										onChange: (e) => setUserAgent(e.target.value),
										style: {
											background: "var(--void-400)",
											border: "1px solid var(--border-default)",
											borderRadius: "6px",
											color: "var(--text-primary)",
											padding: "var(--space-2) var(--space-3)",
											width: "200px",
											fontFamily: "var(--font-body)"
										},
										children: [
											/* @__PURE__ */ jsx("option", { children: "Default" }),
											/* @__PURE__ */ jsx("option", { children: "Chrome macOS" }),
											/* @__PURE__ */ jsx("option", { children: "Chrome Windows" }),
											/* @__PURE__ */ jsx("option", { children: "Firefox" }),
											/* @__PURE__ */ jsx("option", { children: "Mobile Safari" })
										]
									})] })]
								}),
								/* @__PURE__ */ jsx(SButton, {
									variant: "primary",
									size: "md",
									onClick: saveSettings,
									style: { alignSelf: "flex-start" },
									children: "Save"
								})
							]
						}),
						activeTab === "video" && /* @__PURE__ */ jsxs("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "var(--space-5)"
							},
							children: [
								/* @__PURE__ */ jsx("h2", {
									style: { fontSize: "18px" },
									children: "Video Settings"
								}),
								/* @__PURE__ */ jsxs(SPanel, {
									style: {
										padding: "var(--space-5)",
										display: "flex",
										flexDirection: "column",
										gap: "var(--space-4)"
									},
									children: [/* @__PURE__ */ jsxs("div", {
										style: {
											display: "flex",
											gap: "var(--space-6)"
										},
										children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											style: {
												fontSize: "12px",
												color: "var(--text-secondary)",
												display: "block",
												marginBottom: "var(--space-2)"
											},
											children: "Default Resolution"
										}), /* @__PURE__ */ jsxs("select", {
											value: defaultRes,
											onChange: (e) => setDefaultRes(e.target.value),
											style: {
												background: "var(--void-400)",
												border: "1px solid var(--border-default)",
												borderRadius: "6px",
												color: "var(--text-primary)",
												padding: "var(--space-2) var(--space-3)",
												fontFamily: "var(--font-body)"
											},
											children: [
												/* @__PURE__ */ jsx("option", { children: "720p" }),
												/* @__PURE__ */ jsx("option", { children: "1080p" }),
												/* @__PURE__ */ jsx("option", { children: "4k" })
											]
										})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											style: {
												fontSize: "12px",
												color: "var(--text-secondary)",
												display: "block",
												marginBottom: "var(--space-2)"
											},
											children: "Frame Rate"
										}), /* @__PURE__ */ jsxs("select", {
											value: defaultFps,
											onChange: (e) => setDefaultFps(e.target.value),
											style: {
												background: "var(--void-400)",
												border: "1px solid var(--border-default)",
												borderRadius: "6px",
												color: "var(--text-primary)",
												padding: "var(--space-2) var(--space-3)",
												fontFamily: "var(--font-body)"
											},
											children: [
												/* @__PURE__ */ jsx("option", { children: "24" }),
												/* @__PURE__ */ jsx("option", { children: "30" }),
												/* @__PURE__ */ jsx("option", { children: "60" })
											]
										})] })]
									}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										style: {
											fontSize: "12px",
											color: "var(--text-secondary)",
											display: "block",
											marginBottom: "var(--space-2)"
										},
										children: "Default Output Folder"
									}), /* @__PURE__ */ jsxs("div", {
										style: {
											display: "flex",
											gap: "var(--space-2)"
										},
										children: [/* @__PURE__ */ jsx("input", {
											value: outputFolder,
											onChange: (e) => setOutputFolder(e.target.value),
											style: {
												flexGrow: 1,
												height: "32px",
												background: "var(--void-000)",
												border: "1px solid var(--border-default)",
												borderRadius: "6px",
												color: "var(--text-primary)",
												fontFamily: "var(--font-mono)",
												fontSize: "12px",
												padding: "0 var(--space-3)",
												outline: "none"
											}
										}), /* @__PURE__ */ jsx(SButton, {
											variant: "ghost",
											size: "sm",
											onClick: async () => {
												const paths = await window.spectra?.fs?.openPicker({ properties: ["openDirectory"] });
												if (paths?.[0]) setOutputFolder(paths[0]);
											},
											children: "Browse"
										})]
									})] })]
								}),
								/* @__PURE__ */ jsx(SButton, {
									variant: "primary",
									size: "md",
									onClick: saveSettings,
									style: { alignSelf: "flex-start" },
									children: "Save"
								})
							]
						}),
						activeTab === "agent" && /* @__PURE__ */ jsxs("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "var(--space-5)"
							},
							children: [
								/* @__PURE__ */ jsx("h2", {
									style: { fontSize: "18px" },
									children: "Agent Settings"
								}),
								/* @__PURE__ */ jsx(SPanel, {
									style: {
										padding: "var(--space-5)",
										display: "flex",
										flexDirection: "column",
										gap: "var(--space-4)"
									},
									children: /* @__PURE__ */ jsxs("div", {
										style: {
											display: "flex",
											gap: "var(--space-6)"
										},
										children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											style: {
												fontSize: "12px",
												color: "var(--text-secondary)",
												display: "block",
												marginBottom: "var(--space-2)"
											},
											children: "Max Execution Steps"
										}), /* @__PURE__ */ jsx("input", {
											type: "number",
											value: maxSteps,
											onChange: (e) => setMaxSteps(e.target.value),
											style: {
												width: "80px",
												height: "32px",
												background: "var(--void-000)",
												border: "1px solid var(--border-default)",
												borderRadius: "6px",
												color: "var(--text-primary)",
												fontFamily: "var(--font-mono)",
												fontSize: "12px",
												padding: "0 var(--space-3)",
												outline: "none",
												textAlign: "center"
											}
										})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											style: {
												fontSize: "12px",
												color: "var(--text-secondary)",
												display: "block",
												marginBottom: "var(--space-2)"
											},
											children: "Step Timeout (seconds)"
										}), /* @__PURE__ */ jsx("input", {
											type: "number",
											value: timeout,
											onChange: (e) => setTimeout_(e.target.value),
											style: {
												width: "80px",
												height: "32px",
												background: "var(--void-000)",
												border: "1px solid var(--border-default)",
												borderRadius: "6px",
												color: "var(--text-primary)",
												fontFamily: "var(--font-mono)",
												fontSize: "12px",
												padding: "0 var(--space-3)",
												outline: "none",
												textAlign: "center"
											}
										})] })]
									})
								}),
								/* @__PURE__ */ jsx(SButton, {
									variant: "primary",
									size: "md",
									onClick: saveSettings,
									style: { alignSelf: "flex-start" },
									children: "Save"
								})
							]
						}),
						activeTab === "shortcuts" && /* @__PURE__ */ jsxs("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "var(--space-5)"
							},
							children: [/* @__PURE__ */ jsx("h2", {
								style: { fontSize: "18px" },
								children: "Keyboard Shortcuts"
							}), /* @__PURE__ */ jsx(SPanel, {
								style: { padding: "var(--space-5)" },
								children: /* @__PURE__ */ jsx("div", {
									style: {
										display: "flex",
										flexDirection: "column",
										gap: "var(--space-3)"
									},
									children: [
										{
											key: "Ctrl+K",
											action: "Open Command Palette"
										},
										{
											key: "Ctrl+T",
											action: "New Browser Tab"
										},
										{
											key: "Ctrl+W",
											action: "Close Current Tab"
										},
										{
											key: "Ctrl+R",
											action: "Reload Page"
										},
										{
											key: "Ctrl+L",
											action: "Focus URL Bar"
										},
										{
											key: "Ctrl++",
											action: "Zoom In"
										},
										{
											key: "Ctrl+-",
											action: "Zoom Out"
										},
										{
											key: "Ctrl+0",
											action: "Reset Zoom to 100%"
										},
										{
											key: "Ctrl+Enter",
											action: "Submit Agent Prompt"
										},
										{
											key: "Ctrl+.",
											action: "Stop Agent"
										},
										{
											key: "Ctrl+Shift+H",
											action: "Toggle Highlight Mode"
										},
										{
											key: "Escape",
											action: "Close Modal / Palette"
										}
									].map((s) => /* @__PURE__ */ jsxs("div", {
										style: {
											display: "flex",
											justifyContent: "space-between",
											alignItems: "center",
											padding: "var(--space-2) 0",
											borderBottom: "1px solid var(--border-subtle)"
										},
										children: [/* @__PURE__ */ jsx("span", {
											style: {
												fontSize: "13px",
												color: "var(--text-secondary)"
											},
											children: s.action
										}), /* @__PURE__ */ jsx("kbd", {
											style: {
												background: "var(--void-400)",
												border: "1px solid var(--border-default)",
												borderRadius: "4px",
												padding: "2px 8px",
												fontFamily: "var(--font-mono)",
												fontSize: "11px",
												color: "var(--spectra-secondary)"
											},
											children: s.key
										})]
									}, s.key))
								})
							})]
						}),
						activeTab === "about" && /* @__PURE__ */ jsxs("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "var(--space-5)",
								alignItems: "flex-start"
							},
							children: [
								/* @__PURE__ */ jsxs("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: "var(--space-4)"
									},
									children: [/* @__PURE__ */ jsxs("svg", {
										width: "48",
										height: "48",
										viewBox: "0 0 24 24",
										fill: "none",
										children: [/* @__PURE__ */ jsx("polygon", {
											points: "12,3 2,21 22,21",
											stroke: "var(--spectra-primary)",
											strokeWidth: "1.5"
										}), /* @__PURE__ */ jsx("line", {
											x1: "12",
											y1: "3",
											x2: "12",
											y2: "21",
											stroke: "var(--spectra-secondary)",
											strokeWidth: "1"
										})]
									}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										style: {
											fontSize: "24px",
											fontWeight: 800,
											letterSpacing: "-0.04em"
										},
										children: "SPECTRA"
									}), /* @__PURE__ */ jsx("p", {
										style: {
											fontSize: "12px",
											color: "var(--text-muted)"
										},
										children: "v1.0.0 · AI Browser-Agent Video Platform"
									})] })]
								}),
								/* @__PURE__ */ jsx(SPanel, {
									style: {
										padding: "var(--space-5)",
										width: "100%"
									},
									children: /* @__PURE__ */ jsx("div", {
										style: {
											display: "flex",
											flexDirection: "column",
											gap: "var(--space-3)"
										},
										children: [
											["Platform", "Electron 31 + TanStack Start"],
											["Animation", "Framer Motion v12"],
											["State", "Zustand 5 + TanStack Query v5"],
											["Browser Automation", "Playwright CDP"],
											["Video Engine", "Remotion 4 + FFmpeg.wasm"],
											["Database", "SQLite (better-sqlite3)"],
											["Design System", "VOID UI — Crystalline"]
										].map(([label, value]) => /* @__PURE__ */ jsxs("div", {
											style: {
												display: "flex",
												justifyContent: "space-between"
											},
											children: [/* @__PURE__ */ jsx("span", {
												style: {
													color: "var(--text-secondary)",
													fontSize: "13px"
												},
												children: label
											}), /* @__PURE__ */ jsx("span", {
												style: {
													color: "var(--text-muted)",
													fontSize: "12px",
													fontFamily: "var(--font-mono)"
												},
												children: value
											})]
										}, label))
									})
								}),
								/* @__PURE__ */ jsx("p", {
									style: {
										fontSize: "12px",
										color: "var(--text-muted)",
										fontStyle: "italic"
									},
									children: "\"Prompt the world. Render the impossible.\""
								})
							]
						})
					]
				}, activeTab)
			})
		})]
	});
}
//#endregion
export { SettingsPanel as component };
