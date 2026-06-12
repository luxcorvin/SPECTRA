import { a as SHighlightChip, c as SAgentLog, d as SButton, r as useToast, s as SProgressOrb, u as SPanel } from "./spectra-ui-BRFudzhz.js";
import { t as useStudioStore } from "./studio.store-DYTTQ1u6.js";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { jsx, jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion } from "framer-motion";
import { create } from "zustand";
//#region app/stores/agent.store.ts
var useAgentStore = create((set, get) => {
	if (typeof window !== "undefined" && window.spectra) {
		window.spectra.agent.getStatus().then((status) => {
			set({ session: status });
		});
		window.spectra.agent.onUpdate((session) => {
			set({ session });
		});
	}
	return {
		session: null,
		setSession: (session) => set({ session }),
		startAgent: async (prompt) => {
			set({ session: {
				id: "temp",
				prompt,
				status: "planning",
				steps: [],
				currentStep: 0,
				sourceBundle: [],
				videoProject: null,
				logs: [{
					timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString(),
					type: "thinking",
					description: `Initializing agent workflow for: "${prompt}"`,
					status: "START"
				}]
			} });
			await window.spectra.agent.start(prompt);
		},
		stopAgent: async () => {
			await window.spectra.agent.stop();
		},
		initAgent: async () => {
			set({ session: await window.spectra.agent.getStatus() });
		}
	};
});
//#endregion
//#region app/routes/index.tsx?tsr-split=component
function AgentDashboard() {
	const [promptInput, setPromptInput] = useState("");
	const { session, startAgent, stopAgent } = useAgentStore();
	const { setProject } = useStudioStore();
	const { addToast } = useToast();
	const handleCast = (e) => {
		e.preventDefault();
		if (!promptInput.trim()) return;
		startAgent(promptInput.trim());
		addToast({
			title: "Agent Launched",
			message: "Browsing research agent is compiling research...",
			variant: "info"
		});
	};
	const selectSuggestion = (text) => {
		setPromptInput(text);
		startAgent(text);
		addToast({
			title: "Agent Launched",
			message: `Running workflow for suggestion: "${text}"`,
			variant: "info"
		});
	};
	useEffect(() => {
		if (session?.status === "done" && session.videoProject) {
			setProject(session.videoProject);
			addToast({
				title: "Video Composed!",
				message: "Agent research and synthesis is complete. Switch to the Studio panel to preview.",
				variant: "success",
				duration: 6e3
			});
		} else if (session?.status === "error") addToast({
			title: "Agent Failure",
			message: "An error occurred during agent research. Check logs.",
			variant: "error"
		});
	}, [session?.status, session?.videoProject]);
	return /* @__PURE__ */ jsxs("div", {
		style: {
			display: "flex",
			height: "100%",
			width: "100%",
			position: "relative"
		},
		children: [/* @__PURE__ */ jsx(AnimatePresence, { children: (!session || session.status === "idle") && /* @__PURE__ */ jsxs(motion.div, {
			style: {
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				width: "100%",
				padding: "var(--space-12) var(--space-4)",
				zIndex: 10
			},
			initial: {
				opacity: 0,
				y: 15
			},
			animate: {
				opacity: 1,
				y: 0
			},
			exit: {
				opacity: 0,
				y: -20
			},
			transition: { duration: .4 },
			children: [
				/* @__PURE__ */ jsx("h1", {
					style: {
						fontFamily: "var(--font-display)",
						fontWeight: 800,
						fontSize: "64px",
						letterSpacing: "-0.04em",
						lineHeight: 1,
						background: "linear-gradient(180deg, #FFFFFF 0%, rgba(255,255,255,0.4) 100%)",
						WebkitBackgroundClip: "text",
						WebkitTextFillColor: "transparent",
						marginBottom: "var(--space-2)"
					},
					children: "SPECTRA"
				}),
				/* @__PURE__ */ jsx("p", {
					style: {
						color: "var(--text-secondary)",
						fontSize: "14px",
						letterSpacing: "0.2em",
						textTransform: "uppercase",
						marginBottom: "var(--space-8)"
					},
					children: "Prompt the world. Render the impossible."
				}),
				/* @__PURE__ */ jsxs("form", {
					onSubmit: handleCast,
					style: {
						display: "flex",
						width: "100%",
						maxWidth: "650px",
						gap: "var(--space-3)",
						background: "rgba(25, 25, 50, 0.4)",
						border: "1px solid var(--border-default)",
						borderRadius: "50px",
						padding: "var(--space-2) var(--space-3)",
						boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
						position: "relative"
					},
					children: [/* @__PURE__ */ jsx("input", {
						type: "text",
						style: {
							flexGrow: 1,
							background: "transparent",
							border: "none",
							outline: "none",
							color: "var(--text-primary)",
							fontSize: "16px",
							fontFamily: "var(--font-editorial)",
							fontStyle: "italic",
							paddingLeft: "var(--space-4)"
						},
						placeholder: "Describe the video you want to create...",
						value: promptInput,
						onChange: (e) => setPromptInput(e.target.value)
					}), /* @__PURE__ */ jsxs(SButton, {
						type: "submit",
						variant: "primary",
						size: "md",
						style: {
							borderRadius: "30px",
							fontSize: "11px",
							fontWeight: 700,
							letterSpacing: "0.05em"
						},
						children: [/* @__PURE__ */ jsx("span", { children: "CAST" }), /* @__PURE__ */ jsx("svg", {
							width: "12",
							height: "12",
							viewBox: "0 0 24 24",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "3",
							children: /* @__PURE__ */ jsx("polygon", { points: "5,3 19,12 5,21" })
						})]
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					style: {
						display: "flex",
						gap: "var(--space-2)",
						marginTop: "var(--space-5)",
						flexWrap: "wrap",
						justifyContent: "center"
					},
					children: [
						"A documentary about the Sumerian Kings",
						"Explain quantum entanglement visually",
						"History of ancient Rome in 60 seconds"
					].map((sug, idx) => /* @__PURE__ */ jsx(motion.div, {
						initial: {
							opacity: 0,
							scale: .9,
							y: 10
						},
						animate: {
							opacity: 1,
							scale: 1,
							y: 0
						},
						transition: {
							delay: .1 * idx,
							type: "spring",
							stiffness: 500,
							damping: 25
						},
						onClick: () => selectSuggestion(sug),
						style: { cursor: "pointer" },
						children: /* @__PURE__ */ jsx(SHighlightChip, {
							category: idx === 0 ? "REFERENCE" : idx === 1 ? "KEY FACT" : "VISUAL ASSET",
							children: sug
						})
					}, sug))
				})
			]
		}) }), /* @__PURE__ */ jsx(AnimatePresence, { children: session && session.status !== "idle" && /* @__PURE__ */ jsxs(motion.div, {
			style: {
				display: "flex",
				flexDirection: "row",
				width: "100%",
				height: "100%",
				zIndex: 10
			},
			initial: {
				opacity: 0,
				x: -100
			},
			animate: {
				opacity: 1,
				x: 0
			},
			exit: {
				opacity: 0,
				x: 100
			},
			transition: {
				type: "spring",
				stiffness: 350,
				damping: 28
			},
			children: [/* @__PURE__ */ jsxs("div", {
				style: {
					width: "380px",
					borderRight: "1px solid var(--border-subtle)",
					background: "rgba(8, 8, 18, 0.95)",
					display: "flex",
					flexDirection: "column",
					height: "100%"
				},
				children: [
					/* @__PURE__ */ jsxs("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							padding: "var(--space-4)",
							borderBottom: "1px solid var(--border-subtle)"
						},
						children: [/* @__PURE__ */ jsxs("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "var(--space-2)"
							},
							children: [/* @__PURE__ */ jsx("span", {
								className: "anim-pulse",
								style: {
									width: "8px",
									height: "8px",
									borderRadius: "50%",
									backgroundColor: "var(--spectra-primary)",
									boxShadow: "0 0 8px var(--spectra-primary)"
								}
							}), /* @__PURE__ */ jsx("span", {
								style: {
									fontSize: "11px",
									fontWeight: 800,
									letterSpacing: "0.05em"
								},
								children: "AGENT SESSION"
							})]
						}), /* @__PURE__ */ jsx(SButton, {
							variant: "danger",
							size: "sm",
							onClick: stopAgent,
							children: "STOP"
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							padding: "var(--space-6) 0",
							gap: "var(--space-3)"
						},
						children: [/* @__PURE__ */ jsx(SProgressOrb, {
							status: session.status,
							progress: session.status === "rendering" ? .6 : 0
						}), /* @__PURE__ */ jsxs("div", {
							style: {
								textAlign: "center",
								padding: "0 var(--space-4)"
							},
							children: [/* @__PURE__ */ jsxs("p", {
								style: {
									fontSize: "11px",
									color: "var(--text-secondary)",
									textTransform: "uppercase",
									letterSpacing: "0.05em"
								},
								children: ["Status: ", session.status]
							}), /* @__PURE__ */ jsxs("p", {
								style: {
									fontSize: "12px",
									color: "var(--text-muted)",
									marginTop: "2px",
									fontStyle: "italic"
								},
								children: [
									"\"",
									session.prompt,
									"\""
								]
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						style: {
							flexGrow: 1,
							borderTop: "1px solid var(--border-subtle)",
							overflowY: "auto",
							padding: "var(--space-4)"
						},
						children: [/* @__PURE__ */ jsx("h3", {
							style: {
								fontSize: "10px",
								fontWeight: 800,
								color: "var(--text-muted)",
								textTransform: "uppercase",
								marginBottom: "var(--space-3)"
							},
							children: "Execution Plan"
						}), /* @__PURE__ */ jsx("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "var(--space-2)"
							},
							children: session.steps.map((step, idx) => /* @__PURE__ */ jsxs("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: "var(--space-3)",
									padding: "var(--space-2) var(--space-3)",
									background: idx === session.currentStep ? "rgba(123, 108, 246, 0.08)" : "transparent",
									borderRadius: "6px",
									border: idx === session.currentStep ? "1px solid rgba(123, 108, 246, 0.2)" : "1px solid transparent"
								},
								children: [/* @__PURE__ */ jsxs("span", {
									style: { fontSize: "12px" },
									children: [
										step.status === "completed" && "✓",
										step.status === "active" && "◉",
										step.status === "pending" && "○",
										step.status === "failed" && "✕"
									]
								}), /* @__PURE__ */ jsx("span", {
									style: {
										fontSize: "12px",
										color: step.status === "completed" ? "var(--text-muted)" : "var(--text-primary)",
										textDecoration: step.status === "completed" ? "line-through" : "none"
									},
									children: step.description
								})]
							}, step.id))
						})]
					})
				]
			}), /* @__PURE__ */ jsxs("div", {
				style: {
					flexGrow: 1,
					display: "flex",
					flexDirection: "column",
					height: "100%"
				},
				children: [/* @__PURE__ */ jsx("div", {
					style: {
						flexGrow: 3,
						borderBottom: "1px solid var(--border-subtle)",
						background: "var(--void-100)"
					},
					children: /* @__PURE__ */ jsx(SAgentLog, { logs: session.logs })
				}), /* @__PURE__ */ jsxs("div", {
					style: {
						flexGrow: 2,
						background: "rgba(4, 4, 10, 0.95)",
						display: "flex",
						flexDirection: "column",
						padding: "var(--space-4)"
					},
					children: [/* @__PURE__ */ jsxs("div", {
						style: {
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							marginBottom: "var(--space-3)"
						},
						children: [/* @__PURE__ */ jsxs("span", {
							style: {
								fontSize: "10px",
								fontWeight: 800,
								color: "var(--text-secondary)"
							},
							children: [
								"SOURCE BUNDLE (",
								session.sourceBundle.length,
								" items collected)"
							]
						}), /* @__PURE__ */ jsx(Link, {
							to: "/browser",
							children: /* @__PURE__ */ jsx("span", {
								style: {
									fontSize: "11px",
									color: "var(--spectra-secondary)"
								},
								children: "View Web Browser ➔"
							})
						})]
					}), /* @__PURE__ */ jsx("div", {
						style: {
							display: "flex",
							gap: "var(--space-3)",
							overflowX: "auto",
							paddingBottom: "var(--space-2)"
						},
						children: session.sourceBundle.length > 0 ? session.sourceBundle.map((source) => /* @__PURE__ */ jsxs(SPanel, {
							style: {
								width: "180px",
								height: "110px",
								padding: "var(--space-2)",
								display: "flex",
								flexDirection: "column",
								justifyContent: "space-between",
								flexShrink: 0
							},
							children: [source.type === "image" ? /* @__PURE__ */ jsx("img", {
								src: `data:image/jpeg;base64,${source.content}`,
								alt: "",
								style: {
									width: "100%",
									height: "55px",
									objectFit: "cover",
									borderRadius: "4px"
								}
							}) : /* @__PURE__ */ jsx("div", {
								style: {
									height: "55px",
									overflow: "hidden",
									fontSize: "9px",
									color: "var(--text-muted)",
									lineHeight: "1.3"
								},
								children: source.content
							}), /* @__PURE__ */ jsxs("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									marginTop: "var(--space-1)"
								},
								children: [/* @__PURE__ */ jsx("span", {
									style: {
										fontSize: "8px",
										color: "var(--text-secondary)",
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
										maxWidth: "90px"
									},
									children: source.title
								}), /* @__PURE__ */ jsx("span", {
									style: {
										fontSize: "8px",
										fontWeight: 800,
										color: source.category === "KEY FACT" ? "var(--spectra-secondary)" : source.category === "VISUAL ASSET" ? "var(--spectra-gold)" : "var(--spectra-primary)"
									},
									children: source.category
								})]
							})]
						}, source.id)) : /* @__PURE__ */ jsx("div", {
							style: {
								display: "flex",
								width: "100%",
								height: "80px",
								alignItems: "center",
								justifyContent: "center",
								color: "var(--text-muted)",
								fontSize: "12px"
							},
							children: "Waiting to collect assets from browser..."
						})
					})]
				})]
			})]
		}) })]
	});
}
//#endregion
export { AgentDashboard as component };
