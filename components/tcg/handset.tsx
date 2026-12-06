"use client";

import { Device } from "@/components/device";
import type { ReactNode } from "react";

/**
 * The handset all three stage faces are drawn in.
 *
 * It is React Bits Pro's `Device` (components/device.tsx, installed from
 * @reactbits-starter/device-tw) rather than anything of ours: a real machined
 * body with the rails, the buttons, the island, the glass and its glare. What
 * was here before was a rounded rectangle with a light border, and at the size
 * the stage gives it that is what it read as.
 *
 * ONE source for the device, so the three faces differ only in what is on the
 * SCREEN — which is the whole point of the beat: the thing in your hand does
 * not change, what it is showing does.
 *
 * The DEVICE is inert — no drag, no pointer tilt, no intro; the float is its
 * one motion and `prefers-reduced-motion` is handled inside the component.
 *
 * `aria-hidden` on the way in: every face is a picture of a screen — a drawn
 * assistant, or a recording of the client's site being used — and a picture
 * that answered the mouse would invite a click that does nothing. The prose
 * beside the stage carries what each one says. (`live` drops the hiding, for
 * a face whose contents are ever actually operable. Nothing uses it today.)
 *
 * `width="100%"` lets app/stage.css size it (.stage-dev), and the Device's own
 * root is a size container, so the screen's type can go on being set in `cqi`
 * off the handset's width.
 */
export function Handset({
  children,
  live = false,
}: {
  children: ReactNode;
  live?: boolean;
}) {
  return (
    <div className={`phone${live ? " phone--live" : ""}`} aria-hidden={live ? undefined : true}>
      <Device
        width="100%"
        finish="titanium"
        island
        drag={false}
        interactive={false}
        intro={false}
        enableParallax={false}
        enableRotate={false}
        tilt={0}
        float={0.35}
        shadow={0.8}
        screenColor="#ffffff"
      >
        {children}
      </Device>
    </div>
  );
}
