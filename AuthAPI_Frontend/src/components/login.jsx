import { useState } from "react";
import { login } from "../api/auth";
import { saveAuth } from "../utils/auth";

export default function Login() {
    const [form, setForm] = useState({email: "", password: ""});
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await login(form);
            saveAuth(response.data.token, {
                name: response.data.name,
                role: response.data.role
            });
            window.location.href = '/dashboard';
        } catch (err) {
            setError(err.response?.data?.error || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.Card}>
                <h2 style={styles.title}>LOGIN</h2>

                {error && <p style={styles.error}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    <input
                        style={styles.input}
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        required 
                    />

                    <input
                        style={styles.input}
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        required  
                    />

                    <button style={styles.button} type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p style={styles.link}>
                    Don't have an account?{" "}
                    <a href="/register">Register</a>
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#f0f2f5"
    },

    Card: {
        backgroundColor: "#fff",
        padding: "2rem",
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
        width: "100%",
        maxWidth: "400px"
    },

    title: {
        marginBottom: "1.5rem",
        textAlign: "center",
        color: "#333"
    },

    input: {
        width: "100%",
        padding: "0.75rem",
        marginBottom: "1rem",
        borderRadius: "4px",
        border: "1px solid #ddd",
        fontSize: "1rem",
        boxSizing: "border-box"
    },

    button: {
        width: "100%",
        padding: "0.75rem",
        backgroundColor: "#4f46e5",
        color: "#fff",
        border: "none",
        borderRadius: "4px",
        fontSize: "1rem",
        cursor: "pointer"
    },

    error: {
        color: "red",
        marginBottom: "1rem",
        textAlign: "center"
    },

    link: {
        textAlign: "center",
        marginTop: "1rem",
        color: "#666"
    },
};