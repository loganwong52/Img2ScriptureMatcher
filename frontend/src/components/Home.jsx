import { useEffect, useState } from 'react'
import axios from 'axios'

import '../App.css'

import EffectDemo from './EffectDemo'
import CounterButton from './CounterButton'
import IfDemo from './IfDemo'
import ListDemo from './ListDemo'
import ObjectDemo from './ObjectDemo'


function Home() {
    const [message, setMessage] = useState('loading...')
    const [error, setError] = useState(null)

    const [count, setCount] = useState(0)

    // useEffect(() => {
    //   axios.get('http://127.0.0.1:8000/api/ping/')
    //     .then(res => setMessage(res.data.message))
    //     .catch(err => setError(err.message))
    // }, [])

    useEffect(() => {
        // create an variable named load
        // set its value to be an async arrow function
        const load = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:8000/api/ping/')
                setMessage(res.data.message)

            } catch (err) {
                setError(err.message)
            }
        }

        // call load now immediately after creating it
        load()
    }, [])    // this useEffects only runs once on mount

    return (
        <div>
            <h1>Ping test</h1>
            {error ? <p style={{ color: 'red' }}>Error: {error}</p> : <p>Response: {message}</p>}

            <CounterButton count={count} onIncrement={() => setCount((count) => count + 1)} />

            <EffectDemo />

            <IfDemo />

            <ListDemo />

            <ObjectDemo />
        </div>

    )
}

export default Home