import { Link, useParams } from 'react-router-dom';
import { blogs } from '../data/blogs.js';

export default function BlogDetalle() {
  const { id } = useParams();
  const blog = blogs.find((b) => String(b.id) === id);

  if (!blog) {
    return (
      <div role="alert" className="alert alert-warning">
        No encontramos ese blog. <Link to="/blogs">Volver a blogs</Link>
      </div>
    );
  }

  return (
    <article>
      <h2>{blog.titulo}</h2>
      <img src={blog.imagen} alt={blog.titulo} className="img-fluid rounded blog-img my-3" />
      {blog.contenido.map((p, i) => <p key={i}>{p}</p>)}
      <Link to="/blogs" className="btn btn-outline-dark">Volver a blogs</Link>
    </article>
  );
}
