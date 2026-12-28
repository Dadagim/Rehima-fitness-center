import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./AuthContext";
import ThemeProvider from "./ThemeContext.jsx";
import AppRoutes from "./routes/AppRoutes";

const App = () => {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <AuthProvider>
                    <Toaster position="top-right" />
                    <AppRoutes />
                </AuthProvider>
            </BrowserRouter>
        </ThemeProvider>
    );
};

export default App;
