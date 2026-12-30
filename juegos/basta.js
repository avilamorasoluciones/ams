(() => {
"use strict";
const alphabet = [..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"];
const letter = document.getElementById("bastaLetter");
let current = -1;
function changeLetter(button) {
  let next;
  do { next = Math.floor(Math.random() * alphabet.length); } while (alphabet.length > 1 && next === current);
  current = next;
  letter.classList.add("is-changing");
  window.setTimeout(() => {
    letter.textContent = alphabet[current];
    letter.classList.remove("is-changing");
  }, 90);
  button.classList.add("is-pressed");
  window.setTimeout(() => button.classList.remove("is-pressed"), 150);
}
document.querySelectorAll(".basta-pad").forEach(button => {
  button.addEventListener("click", () => changeLetter(button));
});
})();