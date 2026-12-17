const fs = require("fs");

// List of sample websites to randomly pick from
const websites = ["google.com","leetcode.com","facebook.com","youtube.com","github.com","twitter.com","amazon.com","stackoverflow.com"];

// Helper function to pick a random website
const randomWebsite = () => websites[Math.floor(Math.random()*websites.length)];

// BrowserHistory class to simulate operations and compute outputs
class BrowserHistory {
    constructor(homepage) {
        this.history = [homepage];
        this.curr = 0;
    }
    visit(url) {
        this.history = this.history.slice(0, this.curr + 1);
        this.history.push(url);
        this.curr++;
    }
    back(steps) {
        this.curr = Math.max(0, this.curr - steps);
        return this.history[this.curr];
    }
    forward(steps) {
        this.curr = Math.min(this.history.length - 1, this.curr + steps);
        return this.history[this.curr];
    }
}

// Function to generate a single test case
const generateTestCase = () => {
    let operations = [];
    let outputs = [];

    // Step 1: Random homepage
    let homepage = randomWebsite();
    operations.push(`BrowserHistory ${homepage}`);
    outputs.push("null");

    const bh = new BrowserHistory(homepage);

    // Step 2: Random number of additional operations (visits/back/forward)
    const totalOps = Math.floor(Math.random() * 5) + 3; // 3–7 operations total

    for (let i = 1; i < totalOps; i++) {
        let opType = Math.random();
        if (opType < 0.5) { // visit
            let url = randomWebsite();
            operations.push(`visit ${url}`);
            bh.visit(url);
            outputs.push("null");
        } else if (opType < 0.75) { // back
            let steps = Math.floor(Math.random() * 3) + 1;
            operations.push(`back ${steps}`);
            outputs.push(bh.back(steps));
        } else { // forward
            let steps = Math.floor(Math.random() * 3) + 1;
            operations.push(`forward ${steps}`);
            outputs.push(bh.forward(steps));
        }
    }

    // Step 3: Return input/output as strings
    let inputStr = `${operations.length}\n` + operations.join("\n");
    let outputStr = outputs.join("\n");

    return {inputStr, outputStr};
};

// Function to write multiple test cases to files
const generateMultipleTestCases = (num=10) => {
    for (let i = 1; i <= num; i++) {
        const {inputStr, outputStr} = generateTestCase();
        fs.writeFileSync(`${i}.in`, inputStr);
        fs.writeFileSync(`${i}.out`, outputStr);
    }
    console.log(`${num} BrowserHistory test cases generated!`);
};

// Run generator
generateMultipleTestCases(10);
