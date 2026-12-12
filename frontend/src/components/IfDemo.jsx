import { useState } from 'react'

const DEFAULT_AGE = 16

function IfDemo() {
    const [loggedIn, setLoggedIn] = useState(false)
    const [age, setAge] = useState(DEFAULT_AGE)
    const [isAdmin, setIsAdmin] = useState(false)

    // if else
    let greeting

    if (loggedIn) {
        greeting = "Welcome back!"
    } else {
        greeting = "Please log in."
    }

    let ageIncrementAmount = 1

    let ageLabel
    if (age < 13) {
        ageLabel = "Child"
    } else if (age < 18) {
        ageLabel = "Teen"
    } else {
        ageLabel = "Adult"
    }

    return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1>if/else exercise</h1>

            <p>{greeting}</p>

            {/* if/else ternary */}
            {/* <p>{age >= 18 ? 'Adult' : 'Minor'}</p> */}
            {/* <p>{age < 13 ? 'Child' : age < 18 ? 'Teen' : 'Adult'}</p> */}
            <p>{ageLabel}</p>

            {/* <p>{loggedIn && isAdmin && 'Admin panel'}</p> */}
            {loggedIn && isAdmin && <p>Admin panel</p>}

            <button onClick={() => setLoggedIn(!loggedIn)}>
                {loggedIn ? 'Log out' : 'Log in'}
            </button>

            <button onClick={() => { age < 1 ? setAge(0) : setAge(age - ageIncrementAmount) }}>
                Age -{ageIncrementAmount} (now {age})
            </button>

            <button onClick={() => setAge(age + ageIncrementAmount)}>
                Age +{ageIncrementAmount} (now {age})
            </button>

            <button onClick={() => setIsAdmin(!isAdmin)}>
                {isAdmin ? 'Remove Admin' : 'Make Admin'}
            </button>

            <button onClick={() => setAge(DEFAULT_AGE)}>
                Reset age
            </button>
        </div>
    )
}

export default IfDemo