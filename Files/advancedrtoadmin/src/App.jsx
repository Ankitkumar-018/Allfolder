import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { Routes ,Route} from 'react-router-dom'
import NavBar from './Components/Navbar'
import CreateUser from './Components/createAdmin/CreateUser'
import AllUserandDeleteuser from './Components/allUserandDeleteuser/allUserandDeleteuser'
import StateWiseAdminData from './Components/statewiseadmindata/StateWiseAdminData'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <NavBar/>
      {/* Hello world */}
      <Routes>
          <Route path='/' element={<CreateUser/>}/>
          <Route path='/allAdmin' element={<AllUserandDeleteuser/>}/>
          <Route path='/statewiseadmindata'element={<StateWiseAdminData/>}/>

      </Routes>
    </>
  )
}

export default App
