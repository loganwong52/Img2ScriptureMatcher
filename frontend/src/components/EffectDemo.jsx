import { useState, useEffect } from 'react'

import CounterButton from './CounterButton'

function EffectDemo() {
    const [effectDemoCount, setEffectDemoCount] = useState(0)

    useEffect(() => {
        console.log('A: runs after EVERY render')
    })

    useEffect(() => {
        console.log('B: runs ONCE on mount')
    }, [])

    useEffect(() => {
        console.log('C: runs when count changes. count = ', effectDemoCount)
    }, [effectDemoCount])

    return (
        <div>
            <h1>useEffect exercise</h1>
            {/* <button onClick={onIncrement}>
                Count is {count}
            </button> */}
            <CounterButton count={effectDemoCount} onIncrement={() => setEffectDemoCount((count) => count + 1)} />
        </div>

    )


}

export default EffectDemo