// doing this, a red squiggle underlines x, saying
// Cannot redeclare block-scoped variable 'x'.ts(2451) 
// let x = "hello"
// x = 42
// console.log(x)

let x: string = "hello"
// Type 'number' is not assignable to type 'string'.ts(2322)
// x = 42
console.log(x)

export { }
// If I didn't have this line at the end, it would put a red squiggle under x because in another file, there is another let x =
// a .ts file is treated as a module (aka its ow private scope)
// ONLY IF it has a top-level import or export
// if it has neither, TypeScript treats it as a global scope