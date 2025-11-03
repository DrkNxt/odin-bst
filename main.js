import { BST } from "./bst.js";

function getRandomArray(max) {
  const array = [];
  let n = Math.round(Math.random() * max);
  for (let i = 0; i < n; i++) {
    array.push(Math.round(Math.random() * max));
  }
  return array;
}

let bst = new BST(getRandomArray(100));

bst.print();
