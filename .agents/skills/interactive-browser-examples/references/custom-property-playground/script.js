const controls = document.querySelector("#controls");
const preview = document.querySelector("#preview");
const accent = document.querySelector("#accent");
const radius = document.querySelector("#radius");
const accentOutput = document.querySelector("#accent-output");
const radiusOutputs = document.querySelectorAll("#radius-output, #css-radius-output");

function render() {
  const radiusValue = `${radius.value}px`;

  preview.style.setProperty("--accent", accent.value);
  preview.style.setProperty("--radius", radiusValue);
  accentOutput.textContent = accent.value;
  radiusOutputs.forEach((output) => {
    output.textContent = radiusValue;
  });
}

controls.addEventListener("input", render);
controls.addEventListener("reset", () => requestAnimationFrame(render));
render();
