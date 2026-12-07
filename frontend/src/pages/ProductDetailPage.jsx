import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductForm from "../components/ProductForm.jsx";
import { deleteProduct, fetchCategories, fetchProduct, updateProduct } from "../api.js";
import { TAG_LABELS } from "../constants.js";
import styles from "./ProductDetailPage.module.css";

export default function ProductDetailPage() {
  const { id } = useParams(); // text from the URL, for example "3"
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);

  // Loads again if the id in the address changes
  useEffect(() => {
    let ignore = false;

    Promise.all([fetchProduct(id), fetchCategories()])
      .then(([productData, categoriesData]) => {
        if (!ignore) {
          setProduct(productData);
          setCategories(categoriesData);
          setError(null); // an error from a previous id no longer applies
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  // The "Update" in CRUD
  async function handleSave(changes) {
    const updated = await updateProduct(product.id, changes);
    setProduct(updated);
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await deleteProduct(product.id);
      navigate("/"); // back to the list, this page no longer exists
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Loading product...
      </p>
    );
  }

  if (error && !product) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          The product could not be loaded: {error}
        </p>
        <Link to="/" className={styles.back}>
          Back to inventory
        </Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        Back to inventory
      </Link>
      {editing ? (
        <>
          <h2 className={styles.title}>Edit product</h2>
          <ProductForm
            categories={categories}
            initial={product}
            onSubmit={handleSave}
            submitLabel="Save"
            resetAfterSave={false}
            showStatus
          />
          <button className={styles.cancel} onClick={() => setEditing(false)}>
            Cancel
          </button>
        </>
      ) : (
        <>
          <h2
            className={product.available ? styles.title : `${styles.title} ${styles.unavailable}`}
            data-testid="detail-title"
          >
            {product.name}
          </h2>
          {product.photo && (
            <img src={product.photo} alt={product.name} className={styles.photo} />
          )}
          <dl className={styles.fields}>
            <dt>Tag</dt>
            <dd>{TAG_LABELS[product.tag] ?? product.tag}</dd>
            <dt>Category</dt>
            <dd>{product.category_name ?? "No category"}</dd>
            <dt>Status</dt>
            <dd>{product.available ? "Available" : "Unavailable"}</dd>
            <dt>Quantity</dt>
            <dd>{product.quantity ?? 0}</dd>
            <dt>Added on</dt>
            <dd>{new Date(product.created_at).toLocaleString("en-GB")}</dd>
            <dt>ID</dt>
            <dd>{product.id}</dd>
          </dl>
          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button className="btn-primary" onClick={() => setEditing(true)} data-testid="detail-edit">
              Edit
            </button>
            <button className="btn-danger" onClick={handleDelete} data-testid="detail-delete">
              Delete
            </button>
          </div>
        </>
      )}
    </section>
  );
}