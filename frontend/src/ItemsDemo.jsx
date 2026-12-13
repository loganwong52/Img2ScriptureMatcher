import { useState, useEffect } from 'react'
import axios from 'axios'

function ItemsDemo() {
    const [items, setItems] = useState([])
    const [error, setError] = useState(null)

    const [name, setName] = useState('')
    const [price, setPrice] = useState('')

    const [editingId, setEditingId] = useState(null)
    const [editName, setEditName] = useState('')
    const [editPrice, setEditPrice] = useState('')

    // On first MOUNT, get all items from backend and set frontend state items
    useEffect(() => {
        const load = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:8000/api/items/')
                setItems(res.data)

            } catch (err) {
                console.log(err.message)
            }
        }
        load()
    }, [])

    // Call this when you create a new item & thus use POST
    const addItem = async () => {
        try {
            const res = await axios.post('http://127.0.0.1:8000/api/items/',
                {
                    name,
                    price: parseFloat(price),
                })

            // After creating it on backend, reset the frontend state to default values
            setItems([...items, res.data])
            setName('')
            setPrice('')

        } catch (err) {
            setError(err.message)
        }
    }

    // Call this when you delete an item & thus use DELETE 
    const deleteItem = async (id) => {
        try {
            // remove item from list on backend
            const res = await axios.delete(`http://127.0.0.1:8000/api/items/${id}/`)

            // remove item from list on frontend
            setItems(items.filter(
                item => item.id !== id
            ))

        } catch (err) {
            setError(err.message)
        }
    }

    const startEdit = (item) => {
        setEditingId(item.id)
        setEditName(item.name)
        setEditPrice(String(item.price))
    }

    const patchItem = async (id) => {
        try {
            const res = await axios.patch(`http://127.0.0.1:8000/api/items/${id}/`,
                {
                    name: editName,
                    price: parseFloat(editPrice),
                })

            // for loop. If item.id == id, then res.data, else, item
            setItems(items.map(item => item.id === id ? res.data : item))
            setEditingId(null)

        } catch (err) {
            setError(err.message)
        }
    }




    // error handling
    if (error) {
        return (
            <p style={{ color: 'red' }}>
                Error: {error}
            </p>
        )
    }

    return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1>Items</h1>
            <ul>
                {items.map(item => (
                    <li key={item.id}>
                        {editingId === item.id ? (
                            <>
                                <input value={editName} onChange={e => setEditName(e.target.value)} />
                                <input value={editPrice} onChange={e => setEditPrice(e.target.value)} />
                                <button onClick={() => patchItem(item.id)}>Save</button>
                                <button onClick={() => setEditingId(null)}>Cancel</button>
                            </>
                        ) : (
                            <>
                                {item.id} - {item.name} - ${item.price}

                                {/* Patch item button */}
                                <button onClick={() => startEdit(item)}>Edit</button>

                                {/* Delete item button */}
                                <button onClick={() => deleteItem(item.id)}>Delete</button>
                            </>
                        )}

                    </li>
                ))}
            </ul>

            <input value={name} onChange={e => setName(e.target.value)} placeholder='Name'></input>
            <input value={price} onChange={e => setPrice(e.target.value)} placeholder='Price' type='number'></input>

            <button disable={!name.trim() || !price} onClick={addItem}>Add</button>
        </div>
    )
}

export default ItemsDemo