import gsap from "gsap";

export class DialogueSystem {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.speakerEl = rootEl.querySelector(".dlg-speaker");
    this.textEl = rootEl.querySelector(".dlg-text");
    this.hintEl = rootEl.querySelector(".dlg-hint");
    this.lines = [];
    this.index = -1;
    this.locked = false;
    this.onBeat = null;
    this.onComplete = null;
  }

  start(lines, { onBeat, onComplete } = {}) {
    this.lines = Array.isArray(lines) ? lines : [];
    this.index = -1;
    this.onBeat = onBeat || null;
    this.onComplete = onComplete || null;

    if (!this.lines.length) {
      this.hide();
      if (this.onComplete) this.onComplete();
      return;
    }

    this.rootEl.hidden = false;
    gsap.killTweensOf(this.rootEl);
    gsap.fromTo(
      this.rootEl,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }
    );
    this.next();
  }

  next() {
    if (this.locked || this.rootEl.hidden) return false;
    this.index += 1;

    if (this.index >= this.lines.length) {
      this.locked = true;
      gsap.to(this.rootEl, {
        opacity: 0,
        y: 10,
        duration: 0.35,
        ease: "power2.in",
        onComplete: () => {
          this.rootEl.hidden = true;
          this.locked = false;
          if (this.onComplete) this.onComplete();
        }
      });
      return true;
    }

    const line = this.lines[this.index];
    this.locked = true;

    gsap.to([this.speakerEl, this.textEl], {
      opacity: 0,
      y: -6,
      duration: 0.18,
      ease: "power1.in",
      onComplete: () => {
        this.speakerEl.textContent = line.speaker || "";
        this.speakerEl.dataset.speaker = (line.speaker || "").toLowerCase();
        this.textEl.textContent = line.text || "";
        this.hintEl.textContent =
          this.index === this.lines.length - 1 ? "Tap to continue scene" : "Tap for next";

        if (line.beat && this.onBeat) {
          this.onBeat(line.beat, this.index);
        }

        gsap.fromTo(
          [this.speakerEl, this.textEl],
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.06,
            ease: "power2.out",
            onComplete: () => {
              this.locked = false;
            }
          }
        );
      }
    });

    return true;
  }

  hide() {
    gsap.killTweensOf(this.rootEl);
    this.rootEl.hidden = true;
    this.locked = false;
  }
}

