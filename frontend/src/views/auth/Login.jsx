import React, { useState } from "react";
import { Alert, Button, Container, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { login, register, setToken } from "../../lib/api";

const API_URL = (
    process.env.REACT_APP_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

const Login = (props) => {
    const navigate = useNavigate();
    const [mode, setMode] = useState("login"); // "login" | "register"
    const [form, setForm] = useState({
        name: "",
        lastName: "",
        email: "",
        password: "",
    });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const update = (field) => (e) =>
        setForm({ ...form, [field]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            if (mode === "register") {
                await register(form);
            }
            const { accessToken } = await login(form.email, form.password);
            setToken(accessToken);
            navigate("/");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container style={{ maxWidth: 480, marginTop: 100 }}>
            <h2 className="mb-4" style={{ color: "#00d66f" }}>
                {mode === "login" ? "Accedi a Strive Blog" : "Registrati"}
            </h2>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handleSubmit}>
                {mode === "register" && (
                    <>
                        <Form.Group className="mt-3">
                            <Form.Label>Nome</Form.Label>
                            <Form.Control
                                value={form.name}
                                onChange={update("name")}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mt-3">
                            <Form.Label>Cognome</Form.Label>
                            <Form.Control
                                value={form.lastName}
                                onChange={update("lastName")}
                                required
                            />
                        </Form.Group>
                    </>
                )}
                <Form.Group className="mt-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                        type="email"
                        value={form.email}
                        onChange={update("email")}
                        required
                    />
                </Form.Group>
                <Form.Group className="mt-3">
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                        type="password"
                        value={form.password}
                        onChange={update("password")}
                        required
                    />
                </Form.Group>
                <Button
                    type="submit"
                    variant="dark"
                    className="mt-4 w-100"
                    disabled={loading}
                >
                    {loading
                        ? "Attendere..."
                        : mode === "login"
                          ? "Accedi"
                          : "Registrati"}
                </Button>
            </Form>

            <div className="text-center mt-3">
                {mode === "login" ? (
                    <span>
                        Non hai un account?{" "}
                        <Button
                            variant="link"
                            className="p-0"
                            onClick={() => setMode("register")}
                        >
                            Registrati
                        </Button>
                    </span>
                ) : (
                    <span>
                        Hai gi&agrave; un account?{" "}
                        <Button
                            variant="link"
                            className="p-0"
                            onClick={() => setMode("login")}
                        >
                            Accedi
                        </Button>
                    </span>
                )}
            </div>
        </Container>
    );
};

export default Login;
