import React, { useEffect, useState } from "react";
import { Button, Container, Image, Spinner } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import BlogAuthor from "../../components/blog/blog-author/BlogAuthor";
import BlogLike from "../../components/likes/BlogLike";
import { deleteBlog, getBlog, getMe, isLoggedIn } from "../../lib/api";
import "./styles.css";

const Blog = props => {
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const params = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const data = await getBlog(params.id);
        if (data) {
          setBlog(data);
        } else {
          navigate("/404");
        }
      } catch (err) {
        navigate("/404");
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [params.id, navigate]);

  // Recupera l'utente loggato per capire se è l'autore del post.
  useEffect(() => {
    if (!isLoggedIn()) return;
    getMe()
      .then(me => setCurrentUserId(me?._id))
      .catch(() => {});
  }, []);

  const isAuthor =
    blog && blog.author && currentUserId && blog.author._id === currentUserId;

  const handleDelete = async () => {
    if (!window.confirm("Sei sicuro di voler eliminare questo articolo?")) {
      return;
    }
    setDeleting(true);
    try {
      await deleteBlog(blog._id);
      navigate("/");
    } catch (err) {
      alert(err.message);
      setDeleting(false);
    }
  };

  if (loading || !blog) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <div className="blog-details-root">
      <Container>
        <Image className="blog-details-cover" src={blog.cover} fluid />
        <h1 className="blog-details-title">{blog.title}</h1>

        <div className="blog-details-container">
          <div className="blog-details-author">
            <BlogAuthor {...blog.author} />
          </div>
          <div className="blog-details-info">
            {blog.createdAt && <div>{blog.createdAt}</div>}
            {blog.readTime && (
              <div>{`lettura da ${blog.readTime.value} ${blog.readTime.unit}`}</div>
            )}
            <div
              style={{
                marginTop: 20,
              }}
            >
              <BlogLike defaultLikes={["123"]} onChange={console.log} />
            </div>
            {isAuthor && (
              <div style={{ marginTop: 20 }}>
                <Button
                  variant="outline-danger"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? "Eliminazione..." : "Elimina articolo"}
                </Button>
              </div>
            )}
          </div>
        </div>

        <div
          dangerouslySetInnerHTML={{
            __html: blog.content,
          }}
        ></div>
      </Container>
    </div>
  );
};

export default Blog;
