// animations.js: idle animations for my room
const Animations = (() => {
  let parts = {};
  const clock = new THREE.Clock();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // main.js hands over the objects we want to animate
  function init(objects) {
    parts = objects;
  }

  // called once per frame from the animation loop
  function update() {
    if (reducedMotion) return;           // skip movement for people who prefer it
    const t = clock.elapsedTime;         // seconds since start

    if (parts.leaves) {                  // plant sways
      parts.leaves.rotation.z = Math.sin(t * 0.8) * 0.055;
      parts.leaves.rotation.x = Math.cos(t * 0.6) * 0.035;
    }
    if (parts.lampLight) {               // lamp flickers slightly
      parts.lampLight.intensity = 1.2 + Math.sin(t * 2.7) * 0.05;
    }
  }

  return { init, update };
})();
