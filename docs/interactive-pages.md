# Interactive and visual pages: Sam Rose's advice

Thread by Sam Rose (@samwho), 2026-12-30: https://x.com/samwho/status/2138314134546440269

The posts are verbatim and in order; headings, code fences, and bracketed notes are added. Screenshots and videos are left out.

I see lots of people trying to create interactive/visual blog posts, which has become easier in the era of AI. But there's a tonne of rookie mistakes being made. This thread is a bunch of goodies for you to ask your agent about to help you make better posts.

## Animation

First off: you gotta stop using requestAnimationFrame. I know, the name makes it feel like you should use it, but most of the time you shouldn't. Use CSS/Web Animation API instead, unless you're drawing to a canvas (which you should also avoid unless you have to).

requestAnimationFrame does work on the main JS thread, and if you're using it to move things one frame at a time you prevent the browser being able to offload that work to the GPU.

Also some browsers (looking at you, Safari) limit rAF to 60fps even on devices that can go higher.

Recommended reading:
- https://motion.dev/magazine/web-animation-performance-tier-list
- https://kciter.so/posts/the-expensive-main-thread/en/

## Canvas

When you use a <canvas>, resizing it clears it. So setting .width or .height clears the canvas. If you're only ever drawing the canvas in a rAF, this causes your canvas to flash while the page is being resized. You want to also trigger drawing a frame straight after the resize.

The other thing about canvases is they don't account for your screen DPI by default. So if you just use them as-is, your canvas looks blurry on high DPI displays. You want to use window.devicePixelRatio to set the width and height of your canvas correctly.

Addendum to the above: window.devicePixelRatio can change! This can happen if you zoom the page or move a window between monitors. You should listen to changes of it with window.matchMedia.

## Offscreen animations

Pause your animations when they're offscreen! You can use https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API to do this reliably.

## Layout and control

Prevent layout shift as much as you can. Make sure when the user interacts with stuff, nothing moves (except the stuff you intended to). I quite like giving my widgets an `aspect-ratio: ` in CSS so that they have a fixed size that scales with the screen.on say

Put controls below visuals. This makes it so that mobile users don't have to reach over visuals to interact with them, potentially obscuring them in the process.

The user should generally be able to control when things happen. Avoid "on rails" animations. Don't move or change anything until the user presses a button or moves a slider. This gives the user control over speed, and reinforces cause and effect.

## Touch and dragging

Don't make it impossible to scroll! It's easy to accidentally capture the user's scroll gesture in a widget that extends to the edges of the screen, then if the widget is big enough it can become very hard to find the actual page scroll again. Look up `touch-action` on MDN.

Prevent double tap to zoom on buttons for mobile users.

```css
button {
  touch-action: manipulation;
}
```

If you're letting the user drag stuff, lock the pointer to the thing being dragged so that if their finger moves off the element while dragging, they don't lose the drag.

```js
element.addEventListener("pointerdown", event => {
  element.setPointerCapture(event.pointerId);
});
```

## Heavy work

If you do need to do heavy computational work, use web workers: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API. You can even do canvas drawing this way with https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas if you need to.

## Accessibility

You also need to think about the accessibility of your posts more. The tools available to you in 2026 are really good!

For example, the chrome devtools let you simulate different types of colour blindness. Open the devtools, press cmd+shift+p and type "no red"

cmd+shift+p "dont emul" to turn it off again

You can also emulate low contrast and blurry vision the same way.

You can also see how your page is going to get read out by a screen reader with this "show accessibility tree" toggle.

["Show accessibility tree" is in the Accessibility pane of the Elements panel.]

I recommend also adding the accessibility shortcuts to your menu bar so you can easily toggle VoiceOver and see how your posts actually sound through a screen reader.

## Chrome DevTools rendering tab

The "rendering" tab buried deep in Chrome DevTools is also a very good friend.

For example, I use this paint flashing setting all the time. It can show you if you're drawing when you shouldn't be.

You need to be careful with the frame rendering stats, though. It gives you this cool fps counter, but the problem is that having the devtools open reduces your framerate if you're modifying the DOM a lot (which you probably are). So it's not tremendously accurate.

## Libraries

Also: you don’t need a single library to do any of this, and I’d argue you’re doing yourself a disservice if you do. LLMs can work with the web directly, and doing so gives them full control over the outcome. I don’t even use charts libraries anymore, LLMs are good enough.
