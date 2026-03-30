import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Courses from './pages/Courses'
import CourseDetails from './pages/CourseDetails'
import Login from './pages/Login'
import MyOrders from './pages/MyOrders'
import AdminDashboard from './pages/AdminDashboard'
import AddCourse from './pages/AddCourse'
import AllCourses from './pages/AllCourses'
import Orders from './pages/Orders'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e293b',
            color: '#e2e8f0',
            border: '1px solid rgba(20,184,166,.2)',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 500,
          },
          success: { iconTheme: { primary: '#14b8a6', secondary: '#0b0f19' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#0b0f19' } },
        }}
      />
      <Navbar />
      <Routes>
        <Route path="/"                  element={<Home />} />
        <Route path="/courses"           element={<Courses />} />
        <Route path="/course/:id"        element={<CourseDetails />} />
        <Route path="/login"             element={<Login />} />
        <Route path="/my-orders"         element={<MyOrders />} />
        <Route path="/admin"             element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/add-course"  element={<ProtectedRoute><AddCourse /></ProtectedRoute>} />
        <Route path="/admin/courses"     element={<ProtectedRoute><AllCourses /></ProtectedRoute>} />
        <Route path="/admin/orders"      element={<ProtectedRoute><Orders /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
