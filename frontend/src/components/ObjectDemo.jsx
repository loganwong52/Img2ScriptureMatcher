import { useState } from 'react'

function ObjectDemo() {
    const [input, setInput] = useState("")

    const [user, setUser] = useState(
        {
            name: 'Logan',
            age: 25,
            email: 'loganEmail@gmail.com'
        }
    )

    const birthday = () => {
        setUser({ ...user, age: user.age + 1 })
    }

    // The following is WRONG bc user.age increases, 
    // and then setUser goes to update the user. 
    // BUT it sees that the user inside the parenthesis-- 
    // setUser(user), it's age is the same as the current states 
    // So it skips rendering as it thinks there's no point.
    // const birthday = () => {
    //     user.age = user.age + 1
    //     setUser(user)
    // }

    const changeName = (newName) => {
        setUser({ ...user, name: newName })
        setInput("")
    }

    return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1>Object exercise</h1>

            <p>Name: {user.name}</p>
            <p>Age: {user.age}</p>
            <p>Email: {user.email}</p>

            <button onClick={birthday}>It's your birthday!</button>

            {/* Input box to change name */}
            <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='Change name'
            />
            <button disabled={!input.trim()} onClick={() => changeName(input)}>Change Name</button>

        </div>

    )
}

export default ObjectDemo