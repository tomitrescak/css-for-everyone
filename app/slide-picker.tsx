"use client";

import {
	type PointerEvent,
	type ReactNode,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import styles from "./studio.module.css";

type SlideDrag = {
	id: number;
	from: number;
	to: number;
	x: number;
	y: number;
	width: number;
	height: number;
	dropping: boolean;
};

export default function SlidePicker({
	label,
	count,
	activeIndex,
	disabled = false,
	onSelect,
	onReorder,
	children,
}: {
	label: string;
	count: number;
	activeIndex: number;
	disabled?: boolean;
	onSelect: (index: number) => void;
	onReorder: (from: number, to: number) => void;
	children: ReactNode;
}) {
	const [order, setOrder] = useState(() =>
		Array.from({ length: count }, (_, index) => index),
	);
	const [drag, setDrag] = useState<SlideDrag | null>(null);
	const [announcement, setAnnouncement] = useState("");
	const instructionsId = useId();
	const pickerRef = useRef<HTMLElement>(null);
	const overlayRef = useRef<HTMLDivElement>(null);
	const buttons = useRef(new Map<number, HTMLButtonElement>());
	const priorPositions = useRef(new Map<number, DOMRect>());
	const suppressClick = useRef(false);
	const pointer = useRef<{
		id: number;
		pointerId: number;
		startX: number;
		startY: number;
		offsetX: number;
		offsetY: number;
		active: boolean;
		slots: DOMRect[];
	} | null>(null);

	useEffect(() => {
		setOrder((current) => {
			if (current.length === count) return current;
			const nextId = Math.max(-1, ...current) + 1;
			return [
				...current.slice(0, count),
				...Array.from(
					{ length: Math.max(0, count - current.length) },
					(_, index) => nextId + index,
				),
			];
		});
	}, [count]);

	const displayedOrder = [...order];
	if (drag) {
		displayedOrder.splice(displayedOrder.indexOf(drag.id), 1);
		displayedOrder.splice(drag.to, 0, drag.id);
	}
	const orderKey = displayedOrder.join(",");

	useLayoutEffect(() => {
		const positions = new Map<number, DOMRect>();
		const reducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		buttons.current.forEach((element, id) => {
			element.getAnimations().forEach((animation) => animation.cancel());
			const rect = element.getBoundingClientRect();
			positions.set(id, rect);
			const previous = priorPositions.current.get(id);
			if (!previous || reducedMotion || id === drag?.id) return;
			const dx = previous.left - rect.left;
			const dy = previous.top - rect.top;
			if (dx || dy) {
				element.animate(
					[
						{ transform: `translate(${dx}px, ${dy}px)` },
						{ transform: "translate(0, 0)" },
					],
					{ duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" },
				);
			}
		});
		priorPositions.current = positions;
	}, [orderKey, drag?.id]);

	useLayoutEffect(() => {
		if (!drag?.dropping) return;
		const target = buttons.current.get(drag.id);
		const overlay = overlayRef.current;
		if (!target || !overlay) return;
		const rect = target.getBoundingClientRect();
		const animation = overlay.animate(
			[
				{ transform: "translate(0, 0) scale(1.08)" },
				{
					transform: `translate(${rect.left - drag.x}px, ${rect.top - drag.y}px) scale(1)`,
				},
			],
			{
				duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
					? 0
					: 240,
				easing: "cubic-bezier(.2,.8,.2,1)",
				fill: "forwards",
			},
		);
		animation.onfinish = () => setDrag(null);
		return () => {
			animation.onfinish = null;
			animation.cancel();
		};
	}, [drag]);

	const commitReorder = (from: number, to: number) => {
		if (from === to) return;
		rememberPositions();
		const next = [...order];
		const [moved] = next.splice(from, 1);
		next.splice(to, 0, moved);
		setOrder(next);
		onReorder(from, to);
		setAnnouncement(`Slide ${from + 1} moved to position ${to + 1} of ${count}.`);
	};

	const cancelDrag = () => {
		rememberPositions();
		const current = pointer.current;
		pointer.current = null;
		if (current && pickerRef.current?.hasPointerCapture(current.pointerId))
			pickerRef.current.releasePointerCapture(current.pointerId);
		setDrag(null);
	};

	const rememberPositions = () => {
		buttons.current.forEach((element, id) =>
			priorPositions.current.set(id, element.getBoundingClientRect()),
		);
	};

	const movePointer = (event: PointerEvent<HTMLElement>) => {
		const current = pointer.current;
		if (!current || current.pointerId !== event.pointerId) return;
		if (
			!current.active &&
			Math.hypot(
				event.clientX - current.startX,
				event.clientY - current.startY,
			) < 5
		)
			return;
		current.active = true;
		suppressClick.current = true;
		event.preventDefault();
		let to = 0;
		let distance = Infinity;
		current.slots.forEach((rect, index) => {
			const candidate = Math.hypot(
				event.clientX - rect.left - rect.width / 2,
				event.clientY - rect.top - rect.height / 2,
			);
			if (candidate < distance) {
				distance = candidate;
				to = index;
			}
		});
		const rect = current.slots[order.indexOf(current.id)];
		if (!drag || drag.to !== to) rememberPositions();
		setDrag({
			id: current.id,
			from: order.indexOf(current.id),
			to,
			x: event.clientX - current.offsetX,
			y: event.clientY - current.offsetY,
			width: rect.width,
			height: rect.height,
			dropping: false,
		});
	};

	return (
		<nav
			ref={pickerRef}
			className={styles.slidePicker}
			aria-label={label}
			aria-describedby={instructionsId}
			onPointerDownCapture={() => {
				suppressClick.current = false;
			}}
			onPointerMove={movePointer}
			onPointerUp={(event) => {
				const current = pointer.current;
				if (!current || current.pointerId !== event.pointerId) return;
				pointer.current = null;
				if (current.active && drag) {
					commitReorder(drag.from, drag.to);
					setDrag({ ...drag, dropping: true });
				} else {
					onSelect(order.indexOf(current.id));
				}
			}}
			onPointerCancel={cancelDrag}
			onLostPointerCapture={() => {
				if (pointer.current) cancelDrag();
			}}
			onKeyDown={(event) => {
				if (event.key === "Escape" && pointer.current) {
					event.preventDefault();
					cancelDrag();
				}
			}}
			onClickCapture={(event) => {
				if (suppressClick.current && event.detail > 0) {
					event.preventDefault();
					event.stopPropagation();
				}
			}}
		>
			<span id={instructionsId} className={styles.slidePickerStatus}>
				Drag slides to reorder, or focus a slide and press Alt+Left or Alt+Right.
				Press Escape to cancel dragging.
			</span>
			{displayedOrder.map((id) => {
				const index = order.indexOf(id);
				return (
					<button
						key={id}
						ref={(element) => {
							if (element) buttons.current.set(id, element);
							else buttons.current.delete(id);
						}}
						type="button"
						disabled={disabled}
						className={`${styles.slideButton} ${activeIndex === index ? styles.activeSlideButton : ""} ${drag?.id === id ? styles.slideDropSlot : ""}`}
						aria-pressed={activeIndex === index}
						aria-label={`Edit slide ${index + 1}`}
						title={`Slide ${index + 1}: drag to reorder, or use Alt+Left/Right`}
						onClick={() => onSelect(index)}
						onPointerDown={(event) => {
							if (event.button !== 0 || !event.isPrimary || drag?.dropping)
								return;
							const rect = event.currentTarget.getBoundingClientRect();
							pointer.current = {
								id,
								pointerId: event.pointerId,
								startX: event.clientX,
								startY: event.clientY,
								offsetX: event.clientX - rect.left,
								offsetY: event.clientY - rect.top,
								active: false,
								slots: order.map(
									(slideId) =>
										buttons.current.get(slideId)!.getBoundingClientRect(),
								),
							};
							pickerRef.current?.setPointerCapture(event.pointerId);
						}}
						onKeyDown={(event) => {
							if (
								!event.altKey ||
								!["ArrowLeft", "ArrowRight"].includes(event.key) ||
								drag
							)
								return;
							event.preventDefault();
							const to = index + (event.key === "ArrowLeft" ? -1 : 1);
							if (to >= 0 && to < count) commitReorder(index, to);
						}}
					>
						{index + 1}
					</button>
				);
			})}
			{children}
			{drag && (
				<div
					ref={overlayRef}
					className={styles.slideDragOverlay}
					aria-hidden="true"
					style={{
						left: drag.x,
						top: drag.y,
						width: drag.width,
						height: drag.height,
					}}
				>
					{drag.from + 1}
				</div>
			)}
			<span className={styles.slidePickerStatus} role="status">
				{announcement}
			</span>
		</nav>
	);
}
