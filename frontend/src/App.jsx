import { useEffect, useState } from 'react'
import axios from 'axios'

import { Routes, Route, Link } from 'react-router-dom'

import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

import EffectDemo from './components/EffectDemo'
import CounterButton from './components/CounterButton'
import IfDemo from './components/IfDemo'
import ListDemo from './components/ListDemo'
import ObjectDemo from './components/ObjectDemo'

import ItemsDemo from './ItemsDemo'

function App() {
  const [message, setMessage] = useState('loading...')
  const [error, setError] = useState(null)

  const [count, setCount] = useState(0)

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/ping/')
      .then(res => setMessage(res.data.message))
      .catch(err => setError(err.message))
  }, [])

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
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <nav style={{ marginBottom: '1rem', display: 'flex', gap: '1rem' }}>
        <Link to="/">Home</Link>
        <Link to="/items">Items</Link>
      </nav>


      <Routes>
        <Route path='/' element={
          <>
            <h1>Ping test</h1>
            {error ? <p style={{ color: 'red' }}>Error: {error}</p> : <p>Response: {message}</p>}

            <CounterButton count={count} onIncrement={() => setCount((count) => count + 1)} />

            <EffectDemo />

            <IfDemo />

            <ListDemo />

            <ObjectDemo />
          </>
        } />

        <Route path="/items" element={<ItemsDemo />} />
      </Routes>



    </div >
  )
}

export default App

// NOTE: BELOW IS THE DEFAULT VITE REACT FRONTEND
// import { useState } from 'react'
// import heroImg from './assets/hero.png'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <section id="center">
//         <div className="hero">
//           <img src={heroImg} className="base" width="170" height="179" alt="" />
//           <img src={reactLogo} className="framework" alt="React logo" />
//           <img src={viteLogo} className="vite" alt="Vite logo" />
//         </div>
//         <div>
//           <h1>Get started</h1>
//           <p>
//             Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
//           </p>
//         </div>
//         <button
//           type="button"
//           className="counter"
//           onClick={() => setCount((count) => count + 1)}
//         >
//           Count is {count}
//         </button>
//       </section>

//       <div className="ticks"></div>

//       <section id="next-steps">
//         <div id="docs">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#documentation-icon"></use>
//           </svg>
//           <h2>Documentation</h2>
//           <p>Your questions, answered</p>
//           <ul>
//             <li>
//               <a href="https://vite.dev/" target="_blank">
//                 <img className="logo" src={viteLogo} alt="" />
//                 Explore Vite
//               </a>
//             </li>
//             <li>
//               <a href="https://react.dev/" target="_blank">
//                 <img className="button-icon" src={reactLogo} alt="" />
//                 Learn more
//               </a>
//             </li>
//           </ul>
//         </div>
//         <div id="social">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#social-icon"></use>
//           </svg>
//           <h2>Connect with us</h2>
//           <p>Join the Vite community</p>
//           <ul>
//             <li>
//               <a href="https://github.com/vitejs/vite" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#github-icon"></use>
//                 </svg>
//                 GitHub
//               </a>
//             </li>
//             <li>
//               <a href="https://chat.vite.dev/" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#discord-icon"></use>
//                 </svg>
//                 Discord
//               </a>
//             </li>
//             <li>
//               <a href="https://x.com/vite_js" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#x-icon"></use>
//                 </svg>
//                 X.com
//               </a>
//             </li>
//             <li>
//               <a href="https://bsky.app/profile/vite.dev" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#bluesky-icon"></use>
//                 </svg>
//                 Bluesky
//               </a>
//             </li>
//           </ul>
//         </div>
//       </section>

//       <div className="ticks"></div>
//       <section id="spacer"></section>
//     </>
//   )
// }

// export default App
