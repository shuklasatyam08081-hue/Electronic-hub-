import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";

const INITIAL_STATE = {
  name: "",
  category: "",
  description: "",
  brandName: "",
  actualPrice: "",
  discount: "0",
  picture: null,
  tag: "",
  stock: "",
  attributes: "",
  height: "",
  width: "",
  stockStatus: "inStock",
  refundPolicy: "7-day easy replacement for defective items.",
  replacementPolicy: "7-Day Replacement",
  freeDelivery: "false",
  returnPolicy: "7-Day Return",
  isCod: "true",
};

const AddProduct = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [data, setData] = useState(INITIAL_STATE);
  const [categories, setCategories] = useState([]);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await axios.get("/api/category");
        setCategories((res.data.data || []).filter((c) => c.status !== "delete"));
      } catch (err) {
        console.error(err);
      }
    };

    const loadProduct = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const res = await axios.get(`/api/product/details/${id}`);
        const p = res.data.data;
        if (!p) {
          setError("Product not found.");
          return;
        }
        setData({
          name: p.name || "",
          category: typeof p.category === "object" ? p.category?._id || "" : p.category || "",
          description: p.description || "",
          brandName: p.brandName || "",
          actualPrice: p.actualPrice || "",
          discount: p.discount || "0",
          picture: null,
          tag: p.tag || "",
          stock: p.stock || "",
          attributes: p.attributes || "",
          height: p.height || "",
          width: p.width || "",
          stockStatus: p.stockStatus || "inStock",
          refundPolicy: p.refundPolicy || "",
          replacementPolicy: p.replacementPolicy || "",
          freeDelivery: String(p.freeDelivery || "false"),
          returnPolicy: p.returnPolicy || "",
          isCod: String(p.isCod || "true"),
        });
        if (p.images) {
          const fname = p.images.replace(/\\/g, "/").split("/").pop();
          setPreview(p.images.startsWith("http") ? p.images : `/api/product/${encodeURIComponent(fname)}`);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
    loadProduct();
  }, [id]);

  const handleChange = (e) => {
    setError("");
    if (e.target.type === "file") {
      const file = e.target.files?.[0] || null;
      setData((prev) => ({ ...prev, picture: file }));
      if (file) setPreview(URL.createObjectURL(file));
      return;
    }
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!data.name.trim() || !data.category || !data.actualPrice || !data.stock || !data.description.trim() || !data.attributes.trim()) {
      setError("Please fill all required fields marked with *.");
      return;
    }
    if (!isEdit && !data.picture) {
      setError("Please upload a product image.");
      return;
    }

    const formData = new FormData();
    Object.entries(data).forEach(([key, val]) => {
      if (key === "picture") {
        if (val) formData.append("picture", val);
      } else {
        formData.append(key, val ?? "");
      }
    });

    setSaving(true);
    try {
      const res = isEdit
        ? await axios.put(`/api/product/${id}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          })
        : await axios.post("/api/product", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });

      alert(res.data.msg || (isEdit ? "Product updated!" : "Product added!"));
      navigate("/admin/dashboard/product");
    } catch (err) {
      console.error(err);
      setError("Could not save product. Please check all fields and try again.");
    } finally {
      setSaving(false);
    }
  };

  const finalPrice = Math.round(
    Number(data.actualPrice || 0) - (Number(data.actualPrice || 0) * Number(data.discount || 0)) / 100
  );

  if (loading) {
    return <div className="text-center py-5 text-muted">Loading product details…</div>;
  }

  return (
    <div className="container-fluid px-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: "#1a1a2e" }}>
            {isEdit ? "Edit Electronic Component" : "Add New Electronic Component"}
          </h2>
          <p className="text-muted mb-0" style={{ fontSize: "0.88rem" }}>
            {isEdit ? "Update pricing, stock, specs, or image." : "This product will appear immediately on the storefront."}
          </p>
        </div>
        <Link to="/admin/dashboard/product" className="btn btn-outline-secondary">
          ← Back to Products
        </Link>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: 14 }}>
        <div className="card-body p-4">
          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Product Name *</label>
                <input type="text" name="name" value={data.name} onChange={handleChange} className="form-control" placeholder="e.g. ESP32-S3 DevKit Board" required />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Brand Name</label>
                <input type="text" name="brandName" value={data.brandName} onChange={handleChange} className="form-control" placeholder="e.g. Espressif / Arduino" />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Category *</label>
                <select name="category" value={data.category} onChange={handleChange} className="form-select" required>
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Badge / Tag</label>
                <input type="text" value={data.tag} name="tag" onChange={handleChange} className="form-control" placeholder="e.g. Bestseller, New, Robotics" />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">MRP / Actual Price (₹) *</label>
                <input type="number" min="0" value={data.actualPrice} name="actualPrice" onChange={handleChange} className="form-control" placeholder="e.g. 499" required />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Discount (%)</label>
                <input type="number" min="0" max="95" value={data.discount} name="discount" onChange={handleChange} className="form-control" placeholder="e.g. 15" />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Selling Price Preview</label>
                <div className="form-control bg-light fw-bold text-success">
                  ₹{isNaN(finalPrice) ? 0 : finalPrice.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Stock Quantity *</label>
                <input type="number" min="0" value={data.stock} name="stock" onChange={handleChange} className="form-control" placeholder="e.g. 50" required />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Stock Status *</label>
                <select name="stockStatus" onChange={handleChange} className="form-select" value={data.stockStatus}>
                  <option value="inStock">In Stock</option>
                  <option value="outOfStock">Out Of Stock</option>
                </select>
              </div>

              <div className="col-md-2">
                <label className="form-label fw-semibold">Height</label>
                <input type="text" value={data.height} name="height" onChange={handleChange} className="form-control" placeholder="15 mm" />
              </div>

              <div className="col-md-2">
                <label className="form-label fw-semibold">Width</label>
                <input type="text" name="width" value={data.width} onChange={handleChange} className="form-control" placeholder="40 mm" />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Description *</label>
                <textarea name="description" rows={3} value={data.description} onChange={handleChange} className="form-control" placeholder="Write a clear overview of the electronic component and its use cases…" required />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Technical Specifications *</label>
                <input type="text" value={data.attributes} name="attributes" onChange={handleChange} className="form-control" placeholder="Voltage: 5V | Interface: I2C | Current: 15mA | Pins: 4" required />
                <small className="text-muted">Tip: Separate specs with <code>|</code> as <code>Key: Value</code> to display a neat specification table on the product page.</small>
              </div>

              <div className="col-md-8">
                <label className="form-label fw-semibold">Product Image {isEdit ? "(Leave empty to keep current)" : "*"}</label>
                <input type="file" name="picture" accept="image/*" onChange={handleChange} className="form-control" />
              </div>
              <div className="col-md-4 d-flex align-items-end">
                {preview && (
                  <img src={preview} alt="Preview" style={{ width: 96, height: 96, objectFit: "contain", background: "#fff", border: "1px solid #ddd", borderRadius: 10, padding: 4 }} />
                )}
              </div>

              <hr className="my-3" />

              <div className="col-md-4">
                <label className="form-label fw-semibold">Return Policy</label>
                <input type="text" name="returnPolicy" value={data.returnPolicy} onChange={handleChange} className="form-control" />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Replacement Policy</label>
                <input type="text" name="replacementPolicy" value={data.replacementPolicy} onChange={handleChange} className="form-control" />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Refund Policy</label>
                <input type="text" name="refundPolicy" value={data.refundPolicy} onChange={handleChange} className="form-control" />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold d-block">Free Delivery</label>
                <div className="form-check form-check-inline">
                  <input className="form-check-input" type="radio" id="fdYes" name="freeDelivery" value="true" checked={data.freeDelivery === "true"} onChange={handleChange} />
                  <label className="form-check-label" htmlFor="fdYes">Yes</label>
                </div>
                <div className="form-check form-check-inline">
                  <input className="form-check-input" type="radio" id="fdNo" name="freeDelivery" value="false" checked={data.freeDelivery === "false"} onChange={handleChange} />
                  <label className="form-check-label" htmlFor="fdNo">No</label>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold d-block">Cash On Delivery (COD)</label>
                <div className="form-check form-check-inline">
                  <input className="form-check-input" type="radio" id="codYes" name="isCod" value="true" checked={data.isCod === "true"} onChange={handleChange} />
                  <label className="form-check-label" htmlFor="codYes">Yes</label>
                </div>
                <div className="form-check form-check-inline">
                  <input className="form-check-input" type="radio" id="codNo" name="isCod" value="false" checked={data.isCod === "false"} onChange={handleChange} />
                  <label className="form-check-label" htmlFor="codNo">No</label>
                </div>
              </div>

              <div className="col-12 mt-4 d-flex gap-2 justify-content-end">
                <Link to="/admin/dashboard/product" className="btn btn-outline-secondary px-4">Cancel</Link>
                <button type="submit" disabled={saving} className="btn btn-primary px-4 fw-semibold">
                  {saving ? "Saving…" : isEdit ? "Update Product" : "+ Add Product"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;
