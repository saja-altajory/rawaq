import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { GuestRoute, HomeRedirect, ProtectedRoute } from './components/RouteGuards'
import Login from './pages/Login'
import Signup from './pages/Signup'
import AdminDashboard from './pages/AdminDashboard'
import AdminAppointments from './pages/AdminAppointments'
import AdminClients from './pages/AdminClients'
import AdminServices from './pages/AdminServices'
import AdminHours from './pages/AdminHours'
import ClientHome from './pages/ClientHome'
import ClientBooking from './pages/ClientBooking'
import ClientCategory from './pages/ClientCategory'
import ClientProvider from './pages/ClientProvider'
import ClientSearch from './pages/ClientSearch'
import ClientAppointments from './pages/ClientAppointments'
import ClientAccount from './pages/ClientAccount'
import AdminAccount from './pages/AdminAccount'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          {/* للزوار */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>

          {/* مزوّد الخدمة */}
          <Route element={<ProtectedRoute role="provider" />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/appointments" element={<AdminAppointments />} />
            <Route path="/admin/services" element={<AdminServices />} />
            <Route path="/admin/hours" element={<AdminHours />} />
            <Route path="/admin/clients" element={<AdminClients />} />
            <Route path="/admin/account" element={<AdminAccount />} />
          </Route>

          {/* العميل */}
          <Route element={<ProtectedRoute role="client" />}>
            <Route path="/client" element={<ClientHome />} />
            <Route path="/client/category/:categoryId" element={<ClientCategory />} />
            <Route path="/client/provider/:providerId" element={<ClientProvider />} />
            <Route path="/client/booking/:serviceId" element={<ClientBooking />} />
            <Route path="/client/search" element={<ClientSearch />} />
            <Route path="/client/appointments" element={<ClientAppointments />} />
            <Route path="/client/account" element={<ClientAccount />} />
          </Route>

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
