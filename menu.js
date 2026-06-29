import { getStore } from "@netlify/blobs";

export default async (request, context) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };

  if (request.method === "OPTIONS") {
    return new Response("", { status: 200, headers });
  }

  // Get the menu data store
  const store = getStore("menu-data");

  // GET - Read menu data
  if (request.method === "GET") {
    try {
      const data = await store.get("menu", { type: "json" });
      if (data === null) {
        // Return default data if nothing saved yet
        return new Response(JSON.stringify(getDefaultMenu()), { status: 200, headers });
      }
      return new Response(JSON.stringify(data), { status: 200, headers });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
    }
  }

  // POST - Save menu data
  if (request.method === "POST") {
    try {
      const body = await request.json();
      await store.setJSON("menu", body);
      return new Response(JSON.stringify({ success: true, message: "Menu saved!" }), { status: 200, headers });
    } catch (err) {
      return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers });
    }
  }

  return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers });
};

function getDefaultMenu() {
  return {
    "cafe": {
      "name": "Velvet Bean",
      "slogan": "Where Every Cup Tells a Story",
      "tagline": "Artisan Coffee & Handcrafted Delights",
      "established": "2019",
      "address": "42 Brew Avenue, Coffee District, NY 10001",
      "phone": "+1 (555) 234-5678",
      "email": "hello@velvetbean.cafe",
      "hours": {
        "monday": "7:00 AM – 8:00 PM",
        "tuesday": "7:00 AM – 8:00 PM",
        "wednesday": "7:00 AM – 8:00 PM",
        "thursday": "7:00 AM – 8:00 PM",
        "friday": "7:00 AM – 9:00 PM",
        "saturday": "8:00 AM – 9:00 PM",
        "sunday": "8:00 AM – 7:00 PM"
      },
      "social": {
        "instagram": "@velvetbean",
        "facebook": "VelvetBeanCafe"
      }
    },
    "categories": [
      {"id": "coffee", "name": "Coffee", "icon": "coffee", "description": "Expertly brewed from single-origin beans"},
      {"id": "hot-drinks", "name": "Hot Drinks", "icon": "mug", "description": "Warm up with our signature blends"},
      {"id": "cold-drinks", "name": "Cold Drinks", "icon": "ice", "description": "Refreshingly crafted for any season"},
      {"id": "desserts", "name": "Desserts", "icon": "cake", "description": "Baked fresh daily in our kitchen"},
      {"id": "sandwiches", "name": "Sandwiches", "icon": "sandwich", "description": "Made with locally sourced ingredients"}
    ],
    "menuItems": [
      {"id": 1, "name": "Velvet Espresso", "description": "Double shot of our signature dark roast with a silky crema finish", "price": 4.50, "category": "coffee", "image": "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600&h=450&fit=crop&q=80", "badge": "Signature", "dietary": ["vegan"]},
      {"id": 2, "name": "Caramel Macchiato", "description": "Steamed milk, vanilla syrup, espresso, and a drizzle of house-made caramel", "price": 5.75, "category": "coffee", "image": "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=600&h=450&fit=crop&q=80", "badge": "Popular", "dietary": ["vegetarian"]},
      {"id": 3, "name": "Oat Milk Flat White", "description": "Silky oat milk microfoam over a double ristretto with toasted nut notes", "price": 5.25, "category": "coffee", "image": "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600&h=450&fit=crop&q=80", "badge": null, "dietary": ["vegan", "gluten-free"]},
      {"id": 4, "name": "Cold Brew Reserve", "description": "Slow-steeped for 18 hours with hints of dark chocolate and cherry", "price": 5.00, "category": "cold-drinks", "image": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&h=450&fit=crop&q=80", "badge": "Best Seller", "dietary": ["vegan", "gluten-free"]},
      {"id": 5, "name": "Iced Matcha Latte", "description": "Ceremonial grade matcha whisked with oat milk and a touch of honey", "price": 6.00, "category": "cold-drinks", "image": "https://images.unsplash.com/photo-1515823662972-da6a2e4d3114?w=600&h=450&fit=crop&q=80", "badge": null, "dietary": ["vegetarian", "gluten-free"]},
      {"id": 6, "name": "Hibiscus Iced Tea", "description": "Brewed hibiscus petals with fresh lime and a sprig of mint", "price": 4.25, "category": "cold-drinks", "image": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=450&fit=crop&q=80", "badge": null, "dietary": ["vegan", "gluten-free"]},
      {"id": 7, "name": "Hot Chocolate Deluxe", "description": "Belgian dark chocolate, steamed milk, topped with vanilla bean whipped cream", "price": 5.50, "category": "hot-drinks", "image": "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=600&h=450&fit=crop&q=80", "badge": "Popular", "dietary": ["vegetarian"]},
      {"id": 8, "name": "Turmeric Golden Latte", "description": "Coconut milk, turmeric, ginger, cinnamon, and a dash of black pepper", "price": 5.75, "category": "hot-drinks", "image": "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600&h=450&fit=crop&q=80", "badge": null, "dietary": ["vegan", "gluten-free"]},
      {"id": 9, "name": "Chai Spice Latte", "description": "House-blend masala chai with cardamom, cloves, and star anise in steamed milk", "price": 5.25, "category": "hot-drinks", "image": "https://images.unsplash.com/photo-1570968992193-fd6dcfa2c331?w=600&h=450&fit=crop&q=80", "badge": null, "dietary": ["vegetarian"]},
      {"id": 10, "name": "Almond Croissant", "description": "Buttery laminated dough filled with almond frangipane and toasted sliced almonds", "price": 5.00, "category": "desserts", "image": "https://images.unsplash.com/photo-1555507036-ab1f4038028a?w=600&h=450&fit=crop&q=80", "badge": "Fresh Daily", "dietary": ["vegetarian"]},
      {"id": 11, "name": "Salted Caramel Brownie", "description": "Fudgy dark chocolate brownie with sea salt caramel swirl and ganache", "price": 4.75, "category": "desserts", "image": "https://images.unsplash.com/photo-1606313564200-e75d5e30476d?w=600&h=450&fit=crop&q=80", "badge": "Popular", "dietary": ["vegetarian"]},
      {"id": 12, "name": "Lemon Basil Tart", "description": "Zesty lemon curd with fresh basil on a buttery shortbread crust", "price": 6.00, "category": "desserts", "image": "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=600&h=450&fit=crop&q=80", "badge": null, "dietary": ["vegetarian"]},
      {"id": 13, "name": "Avocado & Feta Toast", "description": "Sourdough, smashed avocado, crumbled feta, chili flakes, and microgreens", "price": 9.50, "category": "sandwiches", "image": "https://images.unsplash.com/photo-1588137372308-15f75323ca8d?w=600&h=450&fit=crop&q=80", "badge": "Popular", "dietary": ["vegetarian"]},
      {"id": 14, "name": "Smoked Salmon Bagel", "description": "Everything bagel, house-cured salmon, dill cream cheese, capers, and red onion", "price": 12.00, "category": "sandwiches", "image": "https://images.unsplash.com/photo-1553909489-cd47e3b4430f?w=600&h=450&fit=crop&q=80", "badge": null, "dietary": []},
      {"id": 15, "name": "Caprese Panini", "description": "Fresh mozzarella, heirloom tomatoes, basil pesto, and balsamic glaze on ciabatta", "price": 10.50, "category": "sandwiches", "image": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&h=450&fit=crop&q=80", "badge": null, "dietary": ["vegetarian"]},
      {"id": 16, "name": "Mushroom & Truffle Melt", "description": "Sautéed wild mushrooms, truffle oil, gruyère, and arugula on sourdough", "price": 11.50, "category": "sandwiches", "image": "https://images.unsplash.com/photo-1553909489-cd47e3b4430f?w=600&h=450&fit=crop&q=80", "badge": "Chef's Pick", "dietary": ["vegetarian"]}
    ]
  };
}
