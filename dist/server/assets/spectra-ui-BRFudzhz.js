import React, { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { AnimatePresence, Reorder, motion } from "framer-motion";
import { create } from "zustand";
//#region app/components/spectra-ui/SButton.tsx
var SButton = React.forwardRef(({ children, variant = "primary", size = "md", loading = false, disabled, ...props }, ref) => {
	return /* @__PURE__ */ jsxs(motion.button, {
		ref,
		className: "sp-button",
		"data-variant": variant,
		"data-size": size,
		disabled: disabled || loading,
		whileTap: { scale: .97 },
		transition: {
			type: "spring",
			stiffness: 500,
			damping: 20
		},
		...props,
		children: [loading && /* @__PURE__ */ jsxs("svg", {
			className: "anim-spin",
			style: {
				width: "12px",
				height: "12px",
				marginRight: "6px"
			},
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "3",
			children: [/* @__PURE__ */ jsx("circle", {
				cx: "12",
				cy: "12",
				r: "10",
				strokeOpacity: "0.25"
			}), /* @__PURE__ */ jsx("path", { d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" })]
		}), children]
	});
});
SButton.displayName = "SButton";
//#endregion
//#region app/components/spectra-ui/SPanel.tsx
var SPanel = React.forwardRef(({ children, elevated = false, bordered = false, glow = false, className = "", ...props }, ref) => {
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: `sp-panel noise-overlay-container ${className}`,
		"data-elevated": elevated ? "true" : "false",
		"data-bordered": bordered ? "true" : "false",
		"data-glow": glow ? "true" : "false",
		...props,
		children
	});
});
SPanel.displayName = "SPanel";
//#endregion
//#region app/components/spectra-ui/SInput.tsx
var SInput = React.forwardRef(({ label, mono = false, error = false, value, onChange, onFocus, onBlur, ...props }, ref) => {
	const [focused, setFocused] = useState(false);
	const hasValue = value !== void 0 && value !== null && value !== "";
	const handleFocus = (e) => {
		setFocused(true);
		if (onFocus) onFocus(e);
	};
	const handleBlur = (e) => {
		setFocused(false);
		if (onBlur) onBlur(e);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "sp-input-wrapper",
		"data-active": focused || hasValue ? "true" : "false",
		children: [/* @__PURE__ */ jsx("input", {
			ref,
			className: "sp-input",
			"data-mono": mono ? "true" : "false",
			"data-error": error ? "true" : "false",
			value,
			onChange,
			onFocus: handleFocus,
			onBlur: handleBlur,
			placeholder: " ",
			...props
		}), /* @__PURE__ */ jsx("label", {
			className: "sp-input-label",
			children: label
		})]
	});
});
SInput.displayName = "SInput";
//#endregion
//#region app/components/spectra-ui/STabBar.tsx
var STabBar = ({ tabs, activeId, onTabChange, onTabClose, onNewTab, onReorder }) => {
	return /* @__PURE__ */ jsxs("div", {
		className: "sp-tabbar-wrapper",
		style: {
			display: "flex",
			width: "100%",
			alignItems: "center",
			background: "var(--void-100)"
		},
		children: [/* @__PURE__ */ jsx(Reorder.Group, {
			axis: "x",
			values: tabs,
			onReorder,
			className: "sp-tabbar",
			style: {
				flexGrow: 1,
				listStyle: "none",
				display: "flex"
			},
			children: /* @__PURE__ */ jsx(AnimatePresence, {
				initial: false,
				children: tabs.map((tab) => /* @__PURE__ */ jsxs(Reorder.Item, {
					value: tab,
					onClick: () => onTabChange(tab.id),
					className: "sp-tab",
					"data-active": activeId === tab.id ? "true" : "false",
					initial: {
						opacity: 0,
						scale: .8
					},
					animate: {
						opacity: 1,
						scale: 1
					},
					exit: {
						opacity: 0,
						width: 0,
						transition: { duration: .15 }
					},
					transition: {
						type: "spring",
						stiffness: 500,
						damping: 25
					},
					style: { position: "relative" },
					children: [
						tab.favicon ? /* @__PURE__ */ jsx("img", {
							src: tab.favicon,
							alt: "",
							style: {
								width: "14px",
								height: "14px",
								borderRadius: "2px"
							},
							onError: (e) => {
								e.target.style.display = "none";
							}
						}) : /* @__PURE__ */ jsx("div", { style: {
							width: "14px",
							height: "14px",
							borderRadius: "50%",
							border: "1px solid var(--text-muted)"
						} }),
						/* @__PURE__ */ jsx("span", {
							style: {
								overflow: "hidden",
								textOverflow: "ellipsis",
								whiteSpace: "nowrap"
							},
							children: tab.title || "New Tab"
						}),
						/* @__PURE__ */ jsx("span", {
							className: "sp-tab-close",
							onClick: (e) => {
								e.stopPropagation();
								onTabClose(tab.id);
							},
							children: "✕"
						}),
						activeId === tab.id && /* @__PURE__ */ jsx(motion.div, {
							layoutId: "active-tab-underline",
							className: "sp-tab-underline",
							transition: {
								type: "spring",
								stiffness: 380,
								damping: 30
							}
						})
					]
				}, tab.id))
			})
		}), /* @__PURE__ */ jsx("button", {
			className: "sp-button",
			"data-variant": "ghost",
			"data-size": "sm",
			style: {
				borderRadius: "50%",
				width: "24px",
				height: "24px",
				padding: 0,
				marginRight: "var(--space-2)",
				flexShrink: 0
			},
			onClick: onNewTab,
			children: "＋"
		})]
	});
};
//#endregion
//#region app/components/spectra-ui/SAgentLog.tsx
var SAgentLog = ({ logs }) => {
	const containerRef = useRef(null);
	useEffect(() => {
		if (containerRef.current) containerRef.current.scrollTop = containerRef.current.scrollHeight;
	}, [logs]);
	const getTypeIcon = (type) => {
		switch (type) {
			case "thinking": return "🧠";
			case "navigating": return "🌐";
			case "extracting": return "📥";
			case "done": return "✨";
			case "error": return "🚨";
			default: return "•";
		}
	};
	return /* @__PURE__ */ jsx("div", {
		ref: containerRef,
		className: "sp-agent-log-container",
		children: /* @__PURE__ */ jsx(AnimatePresence, {
			initial: false,
			children: logs.map((log, index) => /* @__PURE__ */ jsxs(motion.div, {
				className: "sp-log-entry",
				"data-type": log.type,
				initial: {
					opacity: 0,
					y: 12,
					scale: .97
				},
				animate: {
					opacity: 1,
					y: 0,
					scale: 1
				},
				exit: { opacity: 0 },
				transition: {
					type: "spring",
					stiffness: 500,
					damping: 30
				},
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "sp-log-time",
						children: log.timestamp
					}),
					/* @__PURE__ */ jsx("span", {
						style: { fontSize: "12px" },
						children: getTypeIcon(log.type)
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "sp-log-desc",
						children: [/* @__PURE__ */ jsxs("span", {
							style: {
								fontWeight: 600,
								color: "var(--text-primary)",
								marginRight: "var(--space-2)"
							},
							children: [log.type.toUpperCase(), ":"]
						}), /* @__PURE__ */ jsx("span", {
							style: { color: "var(--text-secondary)" },
							children: log.description
						})]
					}),
					/* @__PURE__ */ jsx("span", {
						className: "sp-log-status",
						children: log.status
					})
				]
			}, index))
		})
	});
};
//#endregion
//#region app/components/spectra-ui/SProgressOrb.tsx
var SProgressOrb = ({ status = "idle", progress = 0, onClick }) => {
	const getOrbStatus = () => {
		if (status === "collecting") return "executing";
		if (status === "error") return "idle";
		return status;
	};
	const orbStatus = getOrbStatus();
	return /* @__PURE__ */ jsxs("div", {
		className: "sp-progress-orb-wrapper",
		"data-status": orbStatus,
		onClick,
		style: { cursor: onClick ? "pointer" : "default" },
		children: [
			/* @__PURE__ */ jsx("div", { className: "sp-progress-orb" }),
			/* @__PURE__ */ jsxs("svg", {
				className: "sp-progress-orb-svg",
				viewBox: "0 0 140 140",
				children: [
					/* @__PURE__ */ jsx(motion.circle, {
						cx: "70",
						cy: "70",
						r: "60",
						fill: "none",
						stroke: orbStatus === "executing" ? "var(--spectra-secondary)" : orbStatus === "planning" ? "var(--spectra-primary)" : orbStatus === "rendering" ? "var(--spectra-gold)" : orbStatus === "done" ? "var(--spectra-green)" : "rgba(123, 108, 246, 0.2)",
						strokeWidth: "1.5",
						strokeDasharray: "10 40 50 20",
						animate: { rotate: 360 },
						transition: {
							repeat: Infinity,
							duration: orbStatus === "executing" ? 3 : orbStatus === "planning" ? 6 : 12,
							ease: "linear"
						}
					}),
					/* @__PURE__ */ jsx(motion.circle, {
						cx: "70",
						cy: "70",
						r: "48",
						fill: "none",
						stroke: orbStatus === "executing" ? "rgba(0, 212, 255, 0.4)" : orbStatus === "synthesizing" ? "var(--spectra-tertiary)" : "rgba(255, 255, 255, 0.05)",
						strokeWidth: "1",
						strokeDasharray: "40 10 20 30",
						animate: { rotate: -360 },
						transition: {
							repeat: Infinity,
							duration: orbStatus === "executing" ? 2 : orbStatus === "synthesizing" ? 4 : 10,
							ease: "linear"
						}
					}),
					orbStatus === "rendering" && /* @__PURE__ */ jsx("circle", {
						cx: "70",
						cy: "70",
						r: "54",
						fill: "none",
						stroke: "var(--spectra-gold)",
						strokeWidth: "3",
						strokeDasharray: `${progress * 339.29} 339.29`,
						transform: "rotate(-90 70 70)",
						style: { transition: "stroke-dasharray 0.3s ease" }
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				style: {
					position: "absolute",
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
					textAlign: "center",
					pointerEvents: "none",
					zIndex: 5
				},
				children: [/* @__PURE__ */ jsx("span", {
					style: {
						fontSize: "10px",
						fontWeight: 800,
						textTransform: "uppercase",
						letterSpacing: "0.1em",
						color: "rgba(255,255,255,0.7)"
					},
					children: status === "idle" ? "Spectra" : status
				}), status === "rendering" && /* @__PURE__ */ jsxs("span", {
					style: {
						fontSize: "12px",
						fontFamily: "var(--font-mono)",
						fontWeight: 700,
						color: "var(--spectra-gold)",
						marginTop: "2px"
					},
					children: [Math.round(progress * 100), "%"]
				})]
			})
		]
	});
};
//#endregion
//#region app/components/spectra-ui/SZoomControl.tsx
var SZoomControl = ({ zoom, onChange }) => {
	const [isEditing, setIsEditing] = useState(false);
	const [inputValue, setInputValue] = useState("");
	const handleSliderChange = (e) => {
		onChange(parseFloat(e.target.value));
	};
	const handleTextSubmit = (e) => {
		e.preventDefault();
		const val = parseFloat(inputValue);
		if (!isNaN(val)) onChange(Math.max(.1, Math.min(4, val / 100)));
		setIsEditing(false);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "sp-zoom-control",
		children: [
			/* @__PURE__ */ jsx("input", {
				type: "range",
				min: "0.1",
				max: "4.0",
				step: "0.05",
				value: zoom,
				onChange: handleSliderChange,
				className: "sp-zoom-slider"
			}),
			isEditing ? /* @__PURE__ */ jsx("form", {
				onSubmit: handleTextSubmit,
				style: { display: "inline" },
				children: /* @__PURE__ */ jsx("input", {
					type: "text",
					value: inputValue,
					onChange: (e) => setInputValue(e.target.value),
					onBlur: () => setIsEditing(false),
					autoFocus: true,
					style: {
						width: "40px",
						background: "var(--void-000)",
						border: "1px solid var(--border-active)",
						borderRadius: "3px",
						color: "var(--text-primary)",
						fontFamily: "var(--font-mono)",
						fontSize: "11px",
						textAlign: "center",
						outline: "none"
					}
				})
			}) : /* @__PURE__ */ jsxs(motion.span, {
				className: "sp-zoom-badge",
				onClick: () => {
					setInputValue(String(Math.round(zoom * 100)));
					setIsEditing(true);
				},
				whileHover: { scale: 1.05 },
				children: [Math.round(zoom * 100), "%"]
			}),
			/* @__PURE__ */ jsx("button", {
				className: "sp-button",
				"data-variant": "ghost",
				"data-size": "sm",
				style: {
					fontSize: "9px",
					height: "18px",
					padding: "2px 6px",
					marginLeft: "var(--space-1)",
					borderRadius: "4px"
				},
				onClick: () => onChange(1),
				children: "Fit"
			})
		]
	});
};
//#endregion
//#region app/components/spectra-ui/SHighlightChip.tsx
var SHighlightChip = ({ category, children, style }) => {
	return /* @__PURE__ */ jsxs(motion.div, {
		className: "sp-highlight-chip",
		"data-category": category,
		initial: {
			scale: 0,
			opacity: 0,
			rotate: -8
		},
		animate: {
			scale: 1,
			opacity: 1,
			rotate: 0
		},
		transition: {
			type: "spring",
			stiffness: 600,
			damping: 22
		},
		style,
		children: [
			/* @__PURE__ */ jsx("span", { style: {
				width: "6px",
				height: "6px",
				borderRadius: "50%",
				backgroundColor: category === "KEY FACT" ? "var(--spectra-secondary)" : category === "VISUAL ASSET" ? "var(--spectra-gold)" : category === "REFERENCE" ? "var(--spectra-primary)" : "var(--spectra-tertiary)",
				display: "inline-block"
			} }),
			/* @__PURE__ */ jsx("span", { children: category }),
			children && /* @__PURE__ */ jsx("span", {
				style: {
					color: "var(--text-secondary)",
					marginLeft: "var(--space-2)"
				},
				children
			})
		]
	});
};
//#endregion
//#region app/components/spectra-ui/STimeline.tsx
var STimeline = ({ scenes, selectedId, onSelect, onReorder, onDurationChange }) => {
	const handleDurationDrag = (e, sceneId, currentDuration) => {
		e.stopPropagation();
		e.preventDefault();
		const startX = e.clientX;
		const handleMouseMove = (moveEvent) => {
			const deltaX = moveEvent.clientX - startX;
			const deltaSec = Math.round(deltaX / 15 * 2) / 2;
			onDurationChange(sceneId, Math.max(1, currentDuration + deltaSec));
		};
		const handleMouseUp = () => {
			document.removeEventListener("mousemove", handleMouseMove);
			document.removeEventListener("mouseup", handleMouseUp);
		};
		document.addEventListener("mousemove", handleMouseMove);
		document.addEventListener("mouseup", handleMouseUp);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "sp-timeline-container",
		children: [/* @__PURE__ */ jsxs("div", {
			style: {
				display: "flex",
				justifyContent: "space-between",
				alignItems: "center"
			},
			children: [/* @__PURE__ */ jsxs("span", {
				style: {
					fontSize: "11px",
					fontWeight: 800,
					letterSpacing: "0.05em",
					color: "var(--text-secondary)"
				},
				children: [
					"TIMELINE (",
					scenes.length,
					" Scenes)"
				]
			}), /* @__PURE__ */ jsx("span", {
				style: {
					fontSize: "10px",
					color: "var(--text-muted)"
				},
				children: "Drag cards to reorder • Drag right edge of card to change duration"
			})]
		}), /* @__PURE__ */ jsx(Reorder.Group, {
			axis: "x",
			values: scenes,
			onReorder,
			className: "sp-timeline-track",
			style: { listStyle: "none" },
			children: /* @__PURE__ */ jsx(AnimatePresence, {
				initial: false,
				children: scenes.map((scene) => /* @__PURE__ */ jsxs(Reorder.Item, {
					value: scene,
					onClick: () => onSelect(scene.id),
					className: "sp-scene-card",
					"data-active": selectedId === scene.id ? "true" : "false",
					style: { position: "relative" },
					whileDrag: {
						scale: 1.05,
						boxShadow: "var(--glow-primary)",
						zIndex: 100
					},
					children: [
						scene.image && scene.image.startsWith("data:") ? /* @__PURE__ */ jsx("img", {
							src: scene.image,
							alt: "",
							className: "sp-scene-card-img"
						}) : /* @__PURE__ */ jsx("div", {
							className: "sp-scene-card-img",
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								background: "var(--void-300)"
							},
							children: /* @__PURE__ */ jsx("span", {
								style: {
									fontSize: "9px",
									color: "var(--text-muted)"
								},
								children: scene.title
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "2px",
								flexGrow: 1,
								marginTop: "var(--space-2)"
							},
							children: [/* @__PURE__ */ jsxs("span", {
								style: {
									fontSize: "10px",
									fontWeight: 700,
									color: "var(--text-primary)"
								},
								children: ["Scene ", scene.id]
							}), /* @__PURE__ */ jsx("span", {
								className: "sp-scene-card-desc",
								children: scene.text
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "sp-scene-card-info",
							children: [/* @__PURE__ */ jsxs("span", {
								style: {
									color: "var(--spectra-gold)",
									fontFamily: "var(--font-mono)"
								},
								children: [scene.duration.toFixed(1), "s"]
							}), /* @__PURE__ */ jsx("span", {
								style: {
									fontSize: "8px",
									color: "var(--text-muted)"
								},
								children: "REORDER"
							})]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "sp-scene-resize-handle",
							onMouseDown: (e) => handleDurationDrag(e, scene.id, scene.duration),
							title: "Drag to resize scene duration"
						})
					]
				}, scene.id))
			})
		})]
	});
};
//#endregion
//#region app/components/spectra-ui/SToast.tsx
var useToast = create((set) => ({
	toasts: [],
	addToast: (toast) => {
		const id = Math.random().toString(36).substring(7);
		const duration = toast.duration || 4e3;
		set((state) => ({ toasts: [...state.toasts, {
			...toast,
			id,
			duration
		}] }));
		setTimeout(() => {
			set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
		}, duration);
	},
	removeToast: (id) => {
		set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
	}
}));
var SToastContainer = () => {
	const toasts = useToast((state) => state.toasts);
	const removeToast = useToast((state) => state.removeToast);
	return /* @__PURE__ */ jsx("div", {
		className: "sp-toast-container",
		children: /* @__PURE__ */ jsx(AnimatePresence, { children: toasts.map((toast) => /* @__PURE__ */ jsxs(motion.div, {
			className: "sp-toast",
			"data-variant": toast.variant,
			initial: {
				opacity: 0,
				x: 50,
				scale: .9
			},
			animate: {
				opacity: 1,
				x: 0,
				scale: 1
			},
			exit: {
				opacity: 0,
				y: 15,
				scale: .95
			},
			transition: {
				type: "spring",
				stiffness: 400,
				damping: 25
			},
			layout: true,
			children: [
				/* @__PURE__ */ jsxs("div", {
					style: { fontSize: "16px" },
					children: [
						toast.variant === "success" && "✓",
						toast.variant === "error" && "✕",
						toast.variant === "warning" && "⚠",
						toast.variant === "info" && "ℹ"
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "sp-toast-content",
					children: [/* @__PURE__ */ jsx("span", {
						className: "sp-toast-title",
						children: toast.title
					}), /* @__PURE__ */ jsx("span", {
						className: "sp-toast-msg",
						children: toast.message
					})]
				}),
				/* @__PURE__ */ jsx("span", {
					className: "sp-toast-close",
					onClick: () => removeToast(toast.id),
					children: "✕"
				}),
				/* @__PURE__ */ jsx(motion.div, {
					className: "sp-toast-progress",
					initial: { scaleX: 1 },
					animate: { scaleX: 0 },
					transition: {
						duration: (toast.duration || 4e3) / 1e3,
						ease: "linear"
					}
				})
			]
		}, toast.id)) })
	});
};
//#endregion
//#region app/components/spectra-ui/SCommandPalette.tsx
var SCommandPalette = ({ isOpen, onClose }) => {
	const [search, setSearch] = useState("");
	const [selectedIndex, setSelectedIndex] = useState(0);
	const inputRef = useRef(null);
	const commands = [
		{
			id: "nav-wiki",
			category: "Browser",
			name: "Navigate to Wikipedia",
			shortcut: "⌘L",
			action: () => {
				window.spectra.browser.navigate("https://en.wikipedia.org");
				onClose();
			}
		},
		{
			id: "nav-google",
			category: "Browser",
			name: "Navigate to Google",
			shortcut: "⌘G",
			action: () => {
				window.spectra.browser.navigate("https://www.google.com");
				onClose();
			}
		},
		{
			id: "agent-rome",
			category: "Agent",
			name: "Run Agent: Ancient Rome Documentary",
			shortcut: "⌘Enter",
			action: () => {
				window.spectra.agent.start("History of ancient Rome in 60 seconds");
				onClose();
			}
		},
		{
			id: "agent-sumer",
			category: "Agent",
			name: "Run Agent: Sumerian Kings History",
			action: () => {
				window.spectra.agent.start("A documentary about the Sumerian Kings");
				onClose();
			}
		},
		{
			id: "zoom-reset",
			category: "Browser",
			name: "Reset Zoom to 100%",
			shortcut: "⌘0",
			action: () => {
				window.spectra.browser.zoom(1);
				onClose();
			}
		},
		{
			id: "fs-picker",
			category: "System",
			name: "Open Native File Picker",
			action: async () => {
				await window.spectra.fs.openPicker({ properties: ["openFile"] });
				onClose();
			}
		},
		{
			id: "route-studio",
			category: "Navigation",
			name: "Switch to Video Studio",
			shortcut: "⇧S",
			action: () => {
				window.location.hash = "#/studio";
				onClose();
			}
		},
		{
			id: "route-settings",
			category: "Navigation",
			name: "Open App Settings",
			shortcut: "⌘,",
			action: () => {
				window.location.hash = "#/settings";
				onClose();
			}
		}
	];
	const getFilteredCommands = () => {
		if (!search) return commands;
		const query = search.toLowerCase();
		return commands.filter((cmd) => {
			return cmd.name.toLowerCase().includes(query) || cmd.category.toLowerCase().includes(query);
		});
	};
	const filtered = getFilteredCommands();
	useEffect(() => {
		if (isOpen) {
			setSearch("");
			setSelectedIndex(0);
			setTimeout(() => inputRef.current?.focus(), 100);
		}
	}, [isOpen]);
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (!isOpen) return;
			if (e.key === "ArrowDown") {
				e.preventDefault();
				setSelectedIndex((prev) => (prev + 1) % filtered.length);
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
			} else if (e.key === "Enter") {
				e.preventDefault();
				if (filtered[selectedIndex]) filtered[selectedIndex].action();
			} else if (e.key === "Escape") {
				e.preventDefault();
				onClose();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		isOpen,
		filtered,
		selectedIndex,
		onClose
	]);
	const renderHighlightedName = (name) => {
		if (!search) return name;
		const regex = new RegExp(`(${search.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&")})`, "gi");
		return name.split(regex).map((part, idx) => regex.test(part) ? /* @__PURE__ */ jsx("span", {
			className: "sp-palette-match",
			children: part
		}, idx) : part);
	};
	return /* @__PURE__ */ jsx(AnimatePresence, { children: isOpen && /* @__PURE__ */ jsx("div", {
		className: "sp-palette-overlay",
		onClick: onClose,
		children: /* @__PURE__ */ jsxs(motion.div, {
			className: "sp-palette",
			onClick: (e) => e.stopPropagation(),
			initial: {
				opacity: 0,
				y: -40,
				scale: .95
			},
			animate: {
				opacity: 1,
				y: 0,
				scale: 1
			},
			exit: {
				opacity: 0,
				y: -30,
				scale: .98
			},
			transition: {
				type: "spring",
				stiffness: 400,
				damping: 28
			},
			children: [/* @__PURE__ */ jsxs("div", {
				className: "sp-palette-input-wrapper",
				children: [
					/* @__PURE__ */ jsx("span", {
						style: {
							color: "var(--text-muted)",
							marginRight: "var(--space-2)"
						},
						children: "🔍"
					}),
					/* @__PURE__ */ jsx("input", {
						ref: inputRef,
						className: "sp-palette-input",
						placeholder: "Type a command or search...",
						value: search,
						onChange: (e) => {
							setSearch(e.target.value);
							setSelectedIndex(0);
						}
					}),
					/* @__PURE__ */ jsx("span", {
						style: {
							fontSize: "10px",
							color: "var(--text-muted)"
						},
						children: "ESC to close"
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				className: "sp-palette-list",
				children: filtered.length > 0 ? filtered.map((cmd, idx) => /* @__PURE__ */ jsxs("div", {
					className: "sp-palette-item",
					"data-selected": idx === selectedIndex ? "true" : "false",
					onClick: cmd.action,
					onMouseEnter: () => setSelectedIndex(idx),
					children: [/* @__PURE__ */ jsxs("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "var(--space-3)"
						},
						children: [/* @__PURE__ */ jsx("span", {
							style: {
								fontSize: "10px",
								textTransform: "uppercase",
								padding: "2px 5px",
								borderRadius: "3px",
								background: "rgba(255,255,255,0.05)",
								color: "var(--text-muted)"
							},
							children: cmd.category
						}), /* @__PURE__ */ jsx("span", { children: renderHighlightedName(cmd.name) })]
					}), cmd.shortcut && /* @__PURE__ */ jsx("span", {
						className: "sp-palette-shortcut",
						children: cmd.shortcut
					})]
				}, cmd.id)) : /* @__PURE__ */ jsx("div", {
					style: {
						padding: "var(--space-4)",
						textAlign: "center",
						color: "var(--text-muted)"
					},
					children: "No commands matched your query."
				})
			})]
		})
	}) });
};
//#endregion
export { SHighlightChip as a, SAgentLog as c, SButton as d, STimeline as i, STabBar as l, SToastContainer as n, SZoomControl as o, useToast as r, SProgressOrb as s, SCommandPalette as t, SPanel as u };
