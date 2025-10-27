const express = require("express");
const mongoose = require("mongoose");
const app = express();

// Middleware
app.use(express.json());

// ✅ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/productdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("✅ Connected to MongoDB"))
.catch(err => console.error("❌ MongoDB connection error:", err));

// ✅ Define Product Schema
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Product name is required"],
    trim: true
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"]
  },
  category: {
    type: String,
    required: [true, "Category is required"]
  }
}, { timestamps: true });

// ✅ Create Product Model
const Product = mongoose.model("Product", productSchema);

// ✅ ROUTES

// 1️⃣ Create a new product (POST /products)
app.post("/products", async (req, res) => {
  try {
    const { name, price, category } = req.body;

    const product = new Product({ name, price, category });
    await product.save();

    res.status(201).json({ success: true, message: "Product created", data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 2️⃣ Retrieve all products (GET /products)
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3️⃣ Update a product by ID (PUT /products/:id)
app.put("/products/:id", async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, message: "Product updated", data: updatedProduct });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 4️⃣ Delete a product by ID (DELETE /products/:id)
app.delete("/products/:id", async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, message: "Product deleted", data: deletedProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Root route
app.get("/", (req, res) => {
  res.send("🧮 Welcome to the Product CRUD API using Mongoose!");
});

// ✅ Start the server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
