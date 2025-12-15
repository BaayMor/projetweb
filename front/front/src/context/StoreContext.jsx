import { createContext, useEffect, useState } from "react";
import axios from "axios";
import { food_list as staticFoodList } from "../assets/frontend_assets/assets";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const [cartItems, setCartItems] = useState({});
  const [foodList, setFoodList] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const normalizeProducts = (products = []) =>
    products.map((p) => {
      let imageUrl = "";

      if (Array.isArray(p.images) && p.images[0]) {
        const firstImage = p.images[0];
        // Si l'image commence par /uploads, ajouter l'URL du serveur
        if (firstImage.startsWith("/uploads/")) {
          imageUrl = `${API_URL.replace("/api", "")}${firstImage}`;
        } else {
          // Sinon c'est une URL externe
          imageUrl = firstImage;
        }
      } else if (p.image) {
        imageUrl = p.image;
      }

      return {
        ...p,
        image: imageUrl,
      };
    });

  // Fetch produits depuis l'API, fallback sur le seed statique en cas d'erreur
  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const { data } = await axios.get(`${API_URL}/products`);
      const products = data?.data?.products || [];
      const normalizedProducts = normalizeProducts(products);

      // Debug: log des URLs d'images
      console.log(
        "🖼️ Images URLs générées:",
        normalizedProducts.map((p) => ({
          name: p.name,
          image: p.image,
          originalImages: p.images,
        }))
      );

      setFoodList(normalizedProducts);
    } catch (error) {
      console.error(
        "Erreur chargement produits, fallback local:",
        error?.message
      );
      setFoodList(normalizeProducts(staticFoodList));
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Fonction pour ajouter un article au panier
  const addToCart = (itemId) => {
    setCartItems((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));
  };

  // Fonction pour retirer un article du panier
  const removeFromCart = (itemId) => {
    setCartItems((prev) => {
      const newCartItems = { ...prev };

      if (newCartItems[itemId] > 1) {
        newCartItems[itemId] -= 1;
      } else {
        delete newCartItems[itemId];
      }

      return newCartItems;
    });
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const itemId in cartItems) {
      if (cartItems[itemId] > 0) {
        const itemInfo = foodList.find((product) => product._id === itemId);
        if (itemInfo) {
          totalAmount += itemInfo.price * cartItems[itemId];
        }
      }
    }
    return totalAmount;
  };

  const getTotalCartItems = () =>
    Object.values(cartItems).reduce((total, quantity) => total + quantity, 0);

  const contextValue = {
    foodList,
    cartItems,
    addToCart,
    removeFromCart,
    getTotalCartItems,
    getTotalCartAmount,
    loadingProducts,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
export { StoreContext };
