import { useState } from 'react'

function ListDemo() {

    const [items, setItems] = useState(['Apple', 'Banana', 'Cherry'])
    const [input, setInput] = useState('')

    const addItem = () => {
        if (input.trim() === '') {
            return
        }

        setItems([...items, input])

        setInput('')
    }

    return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1>.map() Exercise</h1>

            <ul>
                {
                    items.map((item, index) => (<li key={index}>{item}</li>))
                }
            </ul>

            <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='New item'
            />

            <button onClick={addItem}>Add</button>
        </div>
    )

}

export default ListDemo