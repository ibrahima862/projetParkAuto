import { useState } from 'react'
import { Route } from 'react-router-dom'
import { RouterProvider } from 'react-router'
import { router } from './routes'

function App() {
  const [count, setCount] = useState(0)

  return (
     <RouterProvider router={router}/>
  )
}

export default App
