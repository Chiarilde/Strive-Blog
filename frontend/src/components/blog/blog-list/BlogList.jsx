import React, { useEffect, useState } from "react";
import { Col, Row, Spinner, Alert } from "react-bootstrap";
import { getBlogs } from "../../../lib/api";
import BlogItem from "../blog-item/BlogItem";

const BlogList = (props) => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const data = await getBlogs();
                setPosts(data || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchBlogs();
    }, []);

    if (loading) {
        return (
            <div className="text-center my-5">
                <Spinner animation="border" />
            </div>
        );
    }

    if (error) {
        return (
            <Alert variant="danger">Impossibile caricare i blog: {error}</Alert>
        );
    }

    if (posts.length === 0) {
        return <Alert variant="info">Nessun articolo pubblicato.</Alert>;
    }

    return (
        <Row>
            {posts.map((post, i) => (
                <Col
                    key={post._id || `item-${i}`}
                    md={4}
                    style={{
                        marginBottom: 50,
                    }}
                >
                    <BlogItem {...post} />
                </Col>
            ))}
        </Row>
    );
};

export default BlogList;
