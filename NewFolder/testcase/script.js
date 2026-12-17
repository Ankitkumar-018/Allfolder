// Code to Generate test cases

const readNewFile = (fileIn, fileOut) => {
  const fs = require("fs");
  let value = fs.readFileSync(fileIn, "utf8");
  writeNewFile(fileOut, code(value));
};

const writeNewFile = (file, data) => {
  const fs = require("fs");
  fs.writeFileSync(file, String(data));
};

const testCaseGenerator = () => {
  let lengthsArr = [5, 10, 20, 50, 100, 2000, 5000, 8000, 90000, 100000];

  for (let i = 0; i < 10; i++) {
    let N = lengthsArr[i];

    let { arr, missing } = generateArrayWithOneMissing(N);

    let inp = arr.join(" ");   // input format like: 4 5 1 3

    writeNewFile(`${i + 1}.in`, inp);
    writeNewFile(`${i + 1}.out`, missing);
  }
};

const code = (input) => {
  let arr = input.trim().split(" ").map(Number);
  let n = arr.length + 1;

  let total = (n * (n + 1)) / 2;
  let sum = arr.reduce((a, b) => a + b, 0);

  return total - sum;
};

// ✅ Generate array with one missing number
function generateArrayWithOneMissing(n) {
  let arr = [];

  for (let i = 1; i <= n; i++) {
    arr.push(i);
  }

  // remove random element
  let missingIndex = Math.floor(Math.random() * n);
  let missing = arr[missingIndex];
  arr.splice(missingIndex, 1);

  // shuffle
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return { arr, missing };
}

testCaseGenerator();