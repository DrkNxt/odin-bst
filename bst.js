import { Node } from "./node.js";

class BST {
  /**
   * Creates a new balanced binary search tree
   * @param {Array<number>} array The array to build the bst from
   */
  constructor(array) {
    this.root = this.#buildTree(this.#mergeSort(array));
  }

  /**
   * Takes a sorted array and returns a balanced binary search tree
   * @param {Array<number>} array array from which to build the bst
   * @returns the balanced bst
   */
  #buildTree(array) {
    if (array.length <= 0) {
      return new Node(null);
    }
    if (array.length === 1) {
      return new Node(array[0]);
    }
    let mid = Math.floor(array.length / 2);
    let node = new Node(array[mid]);

    if (0 < mid) {
      node.left = this.#buildTree(array.slice(0, mid));
    }
    if (mid < array.length - 1) {
      node.right = this.#buildTree(array.slice(mid + 1, array.length));
    }
    return node;
  }

  /**
   * Takes an array and sorts it's elements in ascending order
   * @param {Array<number>} array array to sort
   * @returns {Array<number>} the sorted array
   */
  #mergeSort(array) {
    array = [...new Set(array)];
    if (array.length <= 1) return array;
    const sorted = [];
    let mid = Math.floor(array.length / 2);
    const left = this.#mergeSort(array.slice(0, mid));
    const right = this.#mergeSort(array.slice(mid, array.length));
    while (left.length >= 1 && right.length >= 1) {
      if (left[0] <= right[0]) {
        sorted.push(left.shift());
      } else {
        sorted.push(right.shift());
      }
    }
    while (left.length >= 1) {
      sorted.push(left.shift());
    }
    while (right.length >= 1) {
      sorted.push(right.shift());
    }
    return sorted;
  }

  /**
   * Inserts the given value into the bst
   * @param {number} value value to be added
   */
  insert(value) {
    let node = this.root;
    while (node !== null) {
      if (value < node.value) {
        if (node.left === null) {
          node.left = new Node(value);
          if (!this.#isBalanced()) {
            this.#rebalance();
          }
          return;
        }
        node = node.left;
      } else if (value > node.value) {
        if (node.right === null) {
          node.right = new Node(value);
          if (!this.#isBalanced()) {
            this.#rebalance();
          }
          return;
        }
        node = node.right;
      } else {
        // value is already in bst
        return;
      }
    }
    this.root = new Node(value);
  }

  /**
   * Removes the given value from the bst
   * @param {number} value value to be removed
   * @returns true if the value was in the bst, false otherwise
   */
  remove(value) {
    let node = this.root;
    let prevNode = null;
    let prevDirection;
    while (node !== null) {
      if (value < node.value) {
        prevDirection = "left";
        prevNode = node;
        node = node.left;
      } else if (value > node.value) {
        prevDirection = "right";
        prevNode = node;
        node = node.right;
      } else {
        // item found
        let isRoot = prevNode === null;
        if (node.left !== null && node.right !== null) {
          // node has child on left and right
          prevNode = node;
          let successor = node.left;
          prevDirection = "left";
          while (successor.right !== null) {
            prevNode = successor;
            successor = successor.right;
            prevDirection = "right";
          }
          let temp = successor.value;
          successor.value = node.value;
          node.value = temp;
          node = successor;
          isRoot = false;
        }
        if (node.left !== null) {
          // node has child on left
          if (isRoot) {
            this.root = node.left;
          } else if (prevDirection === "left") {
            prevNode.left = node.left;
          } else {
            prevNode.right = node.left;
          }
        } else {
          // node has child on right or no child
          if (isRoot) {
            this.root = node.right;
          } else if (prevDirection === "left") {
            prevNode.left = node.right;
          } else {
            prevNode.right = node.right;
          }
        }
        if (!this.#isBalanced()) {
          this.#rebalance();
        }
        return true;
      }
    }
    return false;
  }

  /**
   * Find and return the node with the given value or null
   * @param {number} value
   * @returns the node with the given value or null
   */
  find(value) {
    let node = this.root;
    let prevNode = null;
    let prevDirection;
    while (node !== null) {
      if (value < node.value) {
        prevDirection = "left";
        prevNode = node;
        node = node.left;
      } else if (value > node.value) {
        prevDirection = "right";
        prevNode = node;
        node = node.right;
      } else {
        return node;
      }
    }
    return null;
  }

  /**
   * Apply the callback function on every node in level order
   * @param {Function} callback
   */
  levelOrderForEach(callback) {
    if (typeof callback !== "function") {
      throw new Error("levelOrderForEach must be called with a valid callback function.");
    }
    if (this.root === null) {
      return;
    }
    let q = [];
    q.push(this.root);
    while (q.length >= 1) {
      let node = q.pop();
      if (node.left !== null) {
        q.unshift(node.left);
      }
      if (node.right !== null) {
        q.unshift(node.right);
      }
      callback(node);
    }
  }

  /**
   * Apply the callback function on every node in preorder
   * @param {Function} callback
   */
  preOrderForEach(callback) {
    if (typeof callback !== "function") {
      throw new Error("preOrderForEach must be called with a valid callback function.");
    }
    if (this.root === null) {
      return;
    }
    let q = [];
    q.push(this.root);
    while (q.length >= 1) {
      let node = q.pop();
      if (node.right !== null) {
        q.push(node.right);
      }
      if (node.left !== null) {
        q.push(node.left);
      }
      callback(node);
    }
  }

  /**
   * Apply the callback function on every node in inorder
   * @param {Function} callback
   */
  inOrderForEach(callback, node = this.root) {
    if (typeof callback !== "function") {
      throw new Error("inOrderForEach must be called with a valid callback function.");
    }
    if (this.root === null) {
      return;
    }
    if (node.left !== null) {
      this.inOrderForEach(callback, node.left);
    }
    callback(node);
    if (node.right !== null) {
      this.inOrderForEach(callback, node.right);
    }
  }

  /**
   * Apply the callback function on every node in postorder
   * @param {Function} callback
   */
  postOrderForEach(callback, node = this.root) {
    if (typeof callback !== "function") {
      throw new Error("postOrderForEach must be called with a valid callback function.");
    }
    if (this.root === null) {
      return;
    }
    if (node.left !== null) {
      this.postOrderForEach(callback, node.left);
    }
    if (node.right !== null) {
      this.postOrderForEach(callback, node.right);
    }
    callback(node);
  }

  /**
   * Returns the number of edges in the longest path from the given node to a leaf node.
   * If the value is not found in the tree, the function returns null.
   * @param {number} value
   * @returns
   */
  height(value) {
    let node = this.find(value);
    if (node === null) {
      return null;
    }
    return this.#heightRec(node) - 1;
  }

  #heightRec(node) {
    let left = 0;
    let right = 0;
    if (node.left !== null) {
      left = this.#heightRec(node.left);
    }
    if (node.right !== null) {
      right = this.#heightRec(node.right);
    }
    return Math.max(left, right) + 1;
  }

  /**
   * Returns the number of edges from the given node to the root node.
   * If the value is not found in the tree, the function returns null.
   * @param {number} value
   * @returns
   */
  depth(value) {
    if (this.find(value) === null) {
      return null;
    }
    return this.#depthRec(value);
  }

  #depthRec(value, node = this.root) {
    if (node === null) {
      return null;
    }
    if (value === node.value) {
      return 0;
    }

    let left = this.#depthRec(value, node.left);
    let right = this.#depthRec(value, node.right);

    if (left !== null) {
      return left + 1;
    }
    if (right !== null) {
      return right + 1;
    }

    return null;
  }

  /**
   * Checks if the bts is balanced
   */
  #isBalanced(node = this.root) {
    if (node === null) {
      return true;
    }
    let heightLeft = 0;
    let heightRight = 0;
    if (node.left !== null) {
      heightLeft = this.#heightRec(node.left);
    }
    if (node.right !== null) {
      heightRight = this.#heightRec(node.right);
    }
    if (Math.abs(heightLeft - heightRight) > 1) {
      return false;
    }
    return this.#isBalanced(node.left) && this.#isBalanced(node.right);
  }

  /**
   * Rebalance the bts
   */
  #rebalance() {
    this.root = this.#buildTree(this.getSortedArray());
  }

  /**
   * Get an array of all values in the bst in inorder
   */
  getSortedArray(node = this.root) {
    let array = [];
    if (node === null) {
      return array;
    }
    if (node.left !== null) {
      array = array.concat(this.getSortedArray(node.left));
    }
    array.push(node.value);
    if (node.right !== null) {
      array = array.concat(this.getSortedArray(node.right));
    }
    return array;
  }

  /**
   * Prints a visual representation of the bst
   */
  print(root = this.root, prefix = "", isLeft = true) {
    if (root === null) {
      return;
    }
    if (root.right !== null) {
      this.print(root.right, `${prefix}${isLeft ? "│   " : "    "}`, false);
    }
    console.log(`${prefix}${isLeft ? "└── " : "┌── "}${root.value}`);
    if (root.left !== null) {
      this.print(root.left, `${prefix}${isLeft ? "    " : "│   "}`, true);
    }
  }
}

export { BST };
