import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/auth";
import { motion } from "framer-motion";

const ProtectedRoute = () => {
  const { isAuthenticated, isInitialized } = useAuthStore();

  // Loading state before authentication initializes
  if (!isInitialized) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-200">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
          className="text-xl font-medium tracking-wide"
        >
          Authenticating...
        </motion.div>
        <div className="mt-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500" />
      </div>
    );
  }

  // If authenticated → render nested routes
  // Else → redirect to login page
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
