function enableVisibilityDemo(demo) {
  const button = demo.querySelector("[data-demo-toggle]");
  const action = demo.querySelector("[data-demo-action]");
  const address = demo.querySelector(".address-text");
  const text = demo.querySelector("[data-demo-text]");
  const status = demo.querySelector("[data-demo-status]");

  if (!button || !action || !address || !text || !status) return;

  const sampleAddress = address.textContent.trim();
  const localPart = text.textContent;
  const mask = "•".repeat(localPart.length);
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789•";
  const animationDuration = 420;
  const frameDuration = 46;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let revealRequested = false;
  let frameId = null;

  function settle(target) {
    frameId = null;
    text.textContent = target;

    const message = revealRequested
      ? sampleAddress
      : "Sample address hidden.";
    if (status.textContent.trim() !== message) status.textContent = message;
  }

  address.setAttribute("aria-hidden", "true");
  text.textContent = mask;
  demo.removeAttribute("data-revealed");
  button.addEventListener("click", () => {
    revealRequested = !revealRequested;
    demo.toggleAttribute("data-revealed", revealRequested);
    action.textContent = revealRequested ? "Hide" : "Reveal";
    if (frameId !== null) window.cancelAnimationFrame(frameId);

    const target = revealRequested ? localPart : mask;
    if (reducedMotion.matches) {
      settle(target);
      return;
    }

    const startedAt = performance.now();
    let previousFrame = -1;

    function animate(now) {
      const elapsed = Math.max(0, now - startedAt);
      if (elapsed >= animationDuration || reducedMotion.matches) {
        settle(target);
        return;
      }

      const frame = Math.floor(elapsed / frameDuration);
      if (frame !== previousFrame) {
        const resolvedLength = Math.floor(frame * frameDuration * target.length / animationDuration);
        const resolved = target.slice(0, resolvedLength);
        const scrambled = target.slice(resolvedLength).replace(/./g, () => {
          return alphabet[Math.floor(Math.random() * alphabet.length)];
        });
        text.textContent = resolved + scrambled;
        previousFrame = frame;
      }

      frameId = window.requestAnimationFrame(animate);
    }

    frameId = window.requestAnimationFrame(animate);
  });
  button.hidden = false;
}

const visibilityDemo = document.querySelector("[data-visibility-demo]");
if (visibilityDemo) enableVisibilityDemo(visibilityDemo);
