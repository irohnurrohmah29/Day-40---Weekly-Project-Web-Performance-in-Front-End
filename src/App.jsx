import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const UserDetail = lazy(() => import("./pages/UserDetail"));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col justify-between bg-gray-50 font-sans">
          <Navbar
            hospitalName="MedikaCare"
            onBookAppointment={() => alert("Membuka form Buat Janji...")}
          />

          <main className="flex-grow">
            <Suspense
              fallback={
                <div className="flex items-center justify-center min-h-[50vh] text-gray-600">
                  Memuat halaman...
                </div>
              }
            >
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Home />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/user/:id"
                  element={
                    <ProtectedRoute>
                      <UserDetail />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </Suspense>
          </main>

          <Footer year={2026} brandName="RS MedikaCare" />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
