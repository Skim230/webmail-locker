function enableLockerDemo(demo) {
  const address = demo.querySelector(".address-text");
  const localPart = address?.querySelector("[data-demo-text]");
  const spokenAddress = demo.querySelector("[data-demo-accessible]");
  const lockers = demo.querySelectorAll("[data-locker]");

  if (!localPart || !spokenAddress || lockers.length === 0) return;

  const original = localPart.textContent;
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const duration = 360;
  const frameDuration = 42;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frameId = null;

  function scrambleAddress() {
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    if (reducedMotion.matches) {
      frameId = null;
      localPart.textContent = original;
      return;
    }

    const start = performance.now();
    let previousFrame = -1;

    function animate(now) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= duration || reducedMotion.matches) {
        frameId = null;
        localPart.textContent = original;
        return;
      }

      const frame = Math.floor(elapsed / frameDuration);
      if (frame !== previousFrame) {
        const settledLength = Math.floor(frame * frameDuration * original.length / duration);
        const scrambled = original.slice(settledLength).replace(/./g, () => {
          return alphabet[Math.floor(Math.random() * alphabet.length)];
        });
        localPart.textContent = original.slice(0, settledLength) + scrambled;
        previousFrame = frame;
      }

      frameId = window.requestAnimationFrame(animate);
    }

    frameId = window.requestAnimationFrame(animate);
  }

  for (const locker of lockers) {
    const drawer = demo.querySelector(`[data-drawer="${locker.dataset.locker}"]`);
    if (!drawer) continue;

    let hovered = false;
    let activated = false;

    function updateDrawer() {
      const open = hovered || activated;
      if (drawer.classList.contains("is-open") === open) return;

      drawer.classList.toggle("is-open", open);
      locker.setAttribute("aria-pressed", String(open));
      if (open) scrambleAddress();
    }

    function activate() {
      if (hovered) {
        scrambleAddress();
        return;
      }
      activated = !activated;
      updateDrawer();
    }

    locker.setAttribute("role", "button");
    locker.setAttribute("tabindex", "0");
    locker.setAttribute("aria-label", `Drawer ${locker.dataset.locker}`);
    locker.setAttribute("aria-pressed", "false");

    locker.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovered = true;
      updateDrawer();
    });

    locker.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "touch") return;
      hovered = false;
      updateDrawer();
    });

    locker.addEventListener("focus", () => {
      if (!locker.matches(":focus-visible")) return;
      activated = true;
      updateDrawer();
    });

    locker.addEventListener("blur", () => {
      activated = false;
      updateDrawer();
    });

    locker.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        hovered = false;
        activated = false;
        updateDrawer();
        return;
      }
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) activate();
    });

    locker.addEventListener("click", activate);
  }

  address.setAttribute("aria-hidden", "true");
  spokenAddress.hidden = false;
  demo.setAttribute("data-enhanced", "");
}

const lockerDemo = document.querySelector("[data-locker-demo]");
if (lockerDemo) enableLockerDemo(lockerDemo);
