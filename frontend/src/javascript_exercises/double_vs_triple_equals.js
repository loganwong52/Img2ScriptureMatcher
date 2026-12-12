console.log(1 == '1')           // true, '1' is coerced to be a number
console.log(1 === '1')          // false
console.log("\n")

console.log(0 == false)         // true, false is coerced to 0
console.log(0 === false)        // false
console.log("\n")

console.log(null == undefined)  // true, this is a special case
console.log(null === undefined) // false
console.log("\n")

console.log('' == false)        // true, '' and false are both coerced to 0
console.log('' === false)       // false
console.log("\n")

// console.log([] == false)        // true, empty list is coerced to 0, so is false
// console.log([] === false)       // false
// This last condition will always return 'false' since JavaScript compares objects by reference, not value.

// 2 arrays point to the same address?
const a = [1, 2, 3]
const b = a
console.log(a == b)
console.log(a === b)
// there is only 1 array, with 2 variables referencing it