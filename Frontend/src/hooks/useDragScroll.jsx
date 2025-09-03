import { useRef, useEffect } from "react";

export function useDragScroll() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let isDown = false;
    let startX;
    let scrollLeft;
    let lastX;
    let velocity = 0;
    let animationFrame;

    const applyMomentum = () => {
      if (Math.abs(velocity) > 0.5) {
        el.scrollLeft -= velocity;
        velocity *= 0.95; // Damping factor
        animationFrame = requestAnimationFrame(applyMomentum);
      }
    };

    const handleMouseDown = (e) => {
      isDown = true;
      el.classList.add("cursor-grabbing");
      el.classList.remove("cursor-grab");
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
      lastX = e.pageX;
      velocity = 0;
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
      e.preventDefault();
    };

    const handleMouseLeave = () => {
      if (isDown) {
        isDown = false;
        el.classList.remove("cursor-grabbing");
        el.classList.add("cursor-grab");
        applyMomentum();
      }
    };

    const handleMouseUp = () => {
      if (isDown) {
        isDown = false;
        el.classList.remove("cursor-grabbing");
        el.classList.add("cursor-grab");
        applyMomentum();
      }
    };

    const handleMouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 1.5; // Enhanced drag sensitivity
      el.scrollLeft = scrollLeft - walk;

      // Calculate velocity for momentum
      velocity = e.pageX - lastX;
      lastX = e.pageX;
    };

    // Touch events for mobile support
    let touchStartY = 0;
    let touchStartX = 0;

    const handleTouchStart = (e) => {
      isDown = true;
      const touch = e.touches[0];
      startX = touch.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
      lastX = touch.pageX;
      velocity = 0;
      touchStartY = touch.pageY;
      touchStartX = touch.pageX;
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };

    const handleTouchMove = (e) => {
      if (!isDown) return;
      const touch = e.touches[0];
      const x = touch.pageX - el.offsetLeft;
      const walk = (x - startX) * 1.5;

      // Only prevent default if horizontal movement is greater than vertical
      const deltaX = Math.abs(touch.pageX - touchStartX);
      const deltaY = Math.abs(touch.pageY - touchStartY);
      if (deltaX > deltaY) {
        e.preventDefault();
        el.scrollLeft = scrollLeft - walk;
        velocity = touch.pageX - lastX;
        lastX = touch.pageX;
      }
      // else: allow vertical scroll (do not preventDefault)
    };

    const handleTouchEnd = () => {
      if (isDown) {
        isDown = false;
        applyMomentum();
      }
    };

    el.addEventListener("mousedown", handleMouseDown);
    el.addEventListener("mouseleave", handleMouseLeave);
    el.addEventListener("mouseup", handleMouseUp);
    el.addEventListener("mousemove", handleMouseMove);
    el.addEventListener("touchstart", handleTouchStart, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", handleTouchEnd);

    // Set initial cursor
    el.classList.add("cursor-grab");

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
      el.removeEventListener("mousedown", handleMouseDown);
      el.removeEventListener("mouseleave", handleMouseLeave);
      el.removeEventListener("mouseup", handleMouseUp);
      el.removeEventListener("mousemove", handleMouseMove);
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  return ref;
}
