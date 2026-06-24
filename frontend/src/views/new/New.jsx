import React, { useCallback, useEffect, useState } from "react";
import { Alert, Button, Container, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { Editor } from "react-draft-wysiwyg";
import "react-draft-wysiwyg/dist/react-draft-wysiwyg.css";
import "./styles.css";
import draftToHtml from "draftjs-to-html";
import { createBlog, isLoggedIn } from "../../lib/api";

const DEFAULT_COVER = "https://picsum.photos/1000/300";

const NewBlogPost = (props) => {
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("Categoria 1");
    const [content, setContent] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!isLoggedIn()) {
            navigate("/login");
        }
    }, [navigate]);

    const handleEditorChange = useCallback((rawContentState) => {
        setContent(draftToHtml(rawContentState));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!title.trim() || !content.trim()) {
            setError("Titolo e contenuto sono obbligatori.");
            return;
        }

        setSubmitting(true);
        try {
            await createBlog({
                title,
                category,
                content,
                cover: DEFAULT_COVER,
            });
            navigate("/");
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Container className="new-blog-container">
            {error && (
                <Alert variant="danger" className="mt-5">
                    {error}
                </Alert>
            )}
            <Form className="mt-5" onSubmit={handleSubmit}>
                <Form.Group controlId="blog-form" className="mt-3">
                    <Form.Label>Titolo</Form.Label>
                    <Form.Control
                        size="lg"
                        placeholder="Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </Form.Group>
                <Form.Group controlId="blog-category" className="mt-3">
                    <Form.Label>Categoria</Form.Label>
                    <Form.Control
                        size="lg"
                        as="select"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option>Categoria 1</option>
                        <option>Categoria 2</option>
                        <option>Categoria 3</option>
                        <option>Categoria 4</option>
                        <option>Categoria 5</option>
                    </Form.Control>
                </Form.Group>
                <Form.Group controlId="blog-content" className="mt-3">
                    <Form.Label>Contenuto Blog</Form.Label>

                    <Editor
                        onChange={handleEditorChange}
                        className="new-blog-content"
                    />
                </Form.Group>
                <Form.Group className="d-flex mt-3 justify-content-end">
                    <Button type="reset" size="lg" variant="outline-dark">
                        Reset
                    </Button>
                    <Button
                        type="submit"
                        size="lg"
                        variant="dark"
                        disabled={submitting}
                        style={{
                            marginLeft: "1em",
                        }}
                    >
                        {submitting ? "Invio..." : "Invia"}
                    </Button>
                </Form.Group>
            </Form>
        </Container>
    );
};

export default NewBlogPost;
