import { useState, useEffect } from 'react'

function EffectDemo() {
    const [count, setCount] = useState(0)

    useEffect(() => {
        console.log('A: runs after EVERY render')
    })

    useEffect(() => {
        console.log('B: runs ONCE on mount')
    }, [])

    useEffect(() => {
        console.log('C: runs when count changs. count = ', count)
    }, [count])

    return (
        <div>
            <h1>useEffect exercise</h1>
            <button onClick={() => setCount(count + 1)}>
                Count is {count}
            </button>
        </div>
    )


}

export default EffectDemo