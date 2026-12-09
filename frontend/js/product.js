// URL de l'API des caméras
const API_URL = "http://localhost:3000/api/cameras";

// Produit actuellement affiché (rempli après l'appel à l'API)
let currentProduct = null;

// Convertit un prix en centimes en texte en euros
function formatPrice(priceInCents) {
  return (priceInCents / 100).toFixed(2).replace(".", ",") + " €";
}

// Récupère l'id du produit dans l'URL (product.html?id=...)
function getProductId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

// Lit le panier dans le localStorage (tableau vide s'il n'existe pas)
function getCart() {
  const cart = localStorage.getItem("cart");
  return cart ? JSON.parse(cart) : [];
}

// Enregistre le panier dans le localStorage
function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Remplit la page avec les informations du produit
function displayProduct(product) {
  document.title = "Photolix - " + product.name;
  document.getElementById("product-image").src = product.imageUrl;
  document.getElementById("product-image").alt = product.name;
  document.getElementById("product-name").textContent = product.name;
  document.getElementById("product-description").textContent = product.description;
  document.getElementById("product-price").textContent = formatPrice(product.price);

  // Une option du menu déroulant par objectif disponible
  const select = document.getElementById("lens-select");
  for (const lens of product.lenses) {
    const option = document.createElement("option");
    option.value = lens;
    option.textContent = lens;
    select.appendChild(option);
  }
}

// Ajoute le produit affiché au panier
function addToCart() {
  const quantity = parseInt(document.getElementById("quantity").value, 10);
  const lens = document.getElementById("lens-select").value;
  const message = document.getElementById("message");

  // Vérifie que la quantité est un entier entre 1 et 10
  if (isNaN(quantity) || quantity < 1 || quantity > 10) {
    message.textContent = "Choisissez une quantité entre 1 et 10.";
    return;
  }

  const cart = getCart();

  // Si le même produit avec le même objectif est déjà dans le panier, on ajoute la quantité
  const existingItem = cart.find(function (item) {
    return item._id === currentProduct._id && item.lens === lens;
  });

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      _id: currentProduct._id,
      name: currentProduct.name,
      price: currentProduct.price,
      imageUrl: currentProduct.imageUrl,
      lens: lens,
      quantity: quantity
    });
  }

  saveCart(cart);
  message.textContent = quantity + " × " + currentProduct.name + " ajouté(s) au panier.";
}

// Récupère le produit depuis l'API grâce à son id
function getProduct() {
  const id = getProductId();

  // Pas d'id dans l'URL : inutile d'appeler l'API
  if (!id) {
    document.getElementById("product").textContent = "Produit introuvable.";
    return;
  }

  fetch(API_URL + "/" + id)
    .then(function (response) {
      // Un id inconnu renvoie une erreur 404 ou 500
      if (!response.ok) {
        throw new Error("Produit introuvable (code " + response.status + ")");
      }
      return response.json();
    })
    .then(function (product) {
      currentProduct = product;
      displayProduct(product);
    })
    .catch(function (error) {
      console.error(error);
      document.getElementById("product").textContent = "Impossible de charger ce produit.";
    });
}

// Clic sur le bouton "Ajouter au panier"
document.getElementById("add-to-cart").addEventListener("click", addToCart);

// Lancement au chargement de la page
getProduct();