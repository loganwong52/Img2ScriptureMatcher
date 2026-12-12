const items = [1, 2, 3];
const input = 4;

const result = [...items, input];


console.log(typeof items)

// the following is not valid javascript:
// let foo = ...items
// console.log(typeof foo)
// ...items should never go on the right side of an equal sign
// it only works in certain context, such as inside [], {}, or a function ()
let foo = [...items]
console.log(foo)
console.log(typeof foo)


console.log(...items)
// console.log(result); // [1, 2, 3, 4]

// GOO
console.log("\n\nGOO")
const goo = [4, 5, 6]
const [...items2] = goo
// basically the same as const item2 = [...goo]

console.log(goo)
console.log(items2)

console.log(goo == items2)  // false??
console.log(goo === items2) //false

for (let i = 0; i < goo.length; i++) {
    console.log(goo[i] == items2[i]) // true!
    console.log(goo[i] === items2[i]) //true... bc goo[i] and items2[i] aren't giving you objects nor addresses. It's giving you the VALUE at said address
}
// goo[i] is a value, and that value happens to be a primitive.
// value is a general term. Primitive is a type of that value.

// How to use the spread operator on the left:
const [first, ...rest] = goo
console.log(first)
console.log(rest)
console.log(goo)

// as opposed to this:
const rest2 = [first, ...goo]
console.log(rest2)


console.log("\n\nFIVE vs FOUR")
let five = 5
let four = 4
console.log(five == four) //false
four = 5
console.log(five == four)  // true
console.log(five === four) //true??