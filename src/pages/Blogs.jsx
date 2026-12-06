import { Link } from 'react-router-dom';
import { blogs } from '../data/blogs.js';

export default function Blogs() {
  return (
    <div>
      <h2 className="text-center mb-4">Noticias importantes</h2>
      {blogs.map((b) => (
        <article key={b.id} className="row bg-light rounded p-3 mb-4 align-items-center">
          <div className="col-12 col-md-7">
            <h3>{b.titulo}</h3>
            <p>{b.resumen}</p>
            <Link to={`/blogs/${b.id}`} className="btn btn-outline-dark">Ver caso</Link>
          </div>
          <div className="col-12 col-md-5 text-center">
            <img src={b.imagen} alt={b.titulo} className="img-fluid rounded blog-img" />
          </div>
        </article>
      ))}
    </div>
  );
}
