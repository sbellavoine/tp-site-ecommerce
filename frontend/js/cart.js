// URL de la route de commande
const ORDER_URL = "http://localhost:3000/api/cameras/order";

// Règles de validation de chaque champ du formulaire
const VALIDATION_RULES = {
  firstName: { regex: /^[A-Za-zÀ-ÿ' -]{2,50}$/, message: "Prénom invalide (lettres uniquement, 2 caractères minimum)." },
  lastName: { regex: /^[A-Za-zÀ-ÿ' -]{2,50}$/, message: "Nom invalide (lettres uniquement, 2 caractères minimum)." },
  address: { regex: /^[A-Za-z0-9À-ÿ',. -]{5,100}$/, message: "Adresse invalide (5 caractères minimum)." },
  city: { regex: /^[A-Za-zÀ-ÿ' -]{2,50}$/, message: "Ville invalide (lettres uniquement)." },
  email: { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Email invalide (exemple : nom@domaine.fr)." }
};

// Convertit un prix en centimes en texte en euros
function formatPrice(priceInCents) {
  return (priceInCents / 100).toFixed(2).replace(".", ",") + " €";
}

// Lit le panier dans le localStorage
function getCart() {
  const cart = localStorage.getItem("cart");
  return cart ? JSON.parse(cart) : [];
}

// Enregistre le panier dans le localStorage
function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Calcule le total du panier en centimes
function getCartTotal(cart) {
  let total = 0;
  for (const item of cart) {
    total += item.price * item.quantity;
  }
  return total;
}

// Affiche le contenu du panier et le total
function displayCart() {
  const cart = getCart();
  const container = document.getElementById("cart-items");
  container.innerHTML = "";

  // Panier vide : on masque le formulaire et le bouton
  if (cart.length === 0) {
    container.textContent = "Votre panier est vide.";
    document.getElementById("cart-total").textContent = "";
    document.getElementById("clear-cart").hidden = true;
    document.getElementById("order-form").hidden = true;
    return;
  }

  cart.forEach(function (item, index) {
    container.innerHTML += `
      <article class="cart-item">
        <img src="${item.imageUrl}" alt="${item.name}">
        <div>
          <h2>${item.name}</h2>
          <p>Objectif : ${item.lens}</p>
          <p>${formatPrice(item.price)} × ${item.quantity}</p>
          <button onclick="removeItem(${index})">Supprimer</button>
        </div>
      </article>
    `;
  });

  document.getElementById("cart-total").textContent = "Total : " + formatPrice(getCartTotal(cart));
}

// Supprime un article du panier grâce à sa position
function removeItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  displayCart();
}

// Vide complètement le panier
function clearCart() {
  localStorage.removeItem("cart");
  displayCart();
}

// Construit l'objet contact à partir du formulaire
function getContact() {
  return {
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    address: document.getElementById("address").value.trim(),
    city: document.getElementById("city").value.trim(),
    email: document.getElementById("email").value.trim()
  };
}

// Vérifie la présence, le type et le format de chaque champ du contact
function validateContact(contact) {
  let isValid = true;

  for (const field in VALIDATION_RULES) {
    const value = contact[field];
    const errorElement = document.getElementById(field + "-error");

    if (typeof value !== "string" || value === "" || !VALIDATION_RULES[field].regex.test(value)) {
      errorElement.textContent = VALIDATION_RULES[field].message;
      isValid = false;
    } else {
      errorElement.textContent = "";
    }
  }

  return isValid;
}

// Construit le tableau d'ids : un id par unité commandée
function getProductIds(cart) {
  const ids = [];
  for (const item of cart) {
    for (let i = 0; i < item.quantity; i++) {
      ids.push(item._id);
    }
  }
  return ids;
}

// Vérifie que products est un tableau non vide de chaînes
function validateProducts(products) {
  return Array.isArray(products) && products.length > 0 && products.every(function (id) {
    return typeof id === "string" && id !== "";
  });
}

// Envoie la commande au serveur
function sendOrder(event) {
  // Empêche le rechargement de la page par le formulaire
  event.preventDefault();

  const formError = document.getElementById("form-error");
  const cart = getCart();
  const contact = getContact();
  const products = getProductIds(cart);

  // Validation avant envoi : on n'appelle pas l'API si quelque chose est faux
  if (!validateContact(contact)) {
    formError.textContent = "Merci de corriger les champs en rouge.";
    return;
  }
  if (!validateProducts(products)) {
    formError.textContent = "Votre panier est vide.";
    return;
  }
  formError.textContent = "";

  fetch(ORDER_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contact: contact, products: products })
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Erreur serveur (code " + response.status + ")");
      }
      return response.json();
    })
    .then(function (data) {
      // On garde ce qu'il faut pour la page de confirmation
      const order = {
        orderId: data.orderId,
        contact: data.contact,
        items: cart,
        total: getCartTotal(cart)
      };
      localStorage.setItem("order", JSON.stringify(order));

      // La commande est passée : on vide le panier et on change de page
      localStorage.removeItem("cart");
      window.location.href = "confirmation.html";
    })
    .catch(function (error) {
      console.error(error);
      formError.textContent = "La commande n'a pas pu être envoyée. Réessayez plus tard.";
    });
}

// Écouteurs d'événements
document.getElementById("clear-cart").addEventListener("click", clearCart);
document.getElementById("order-form").addEventListener("submit", sendOrder);

// Affichage au chargement de la page
displayCart();