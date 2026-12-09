// URL de l'API des caméras
const API_URL = "http://localhost:3000/api/cameras";

// Convertit un prix en centimes (49900) en texte en euros ("499,00 €")
function formatPrice(priceInCents) {
  return (priceInCents / 100).toFixed(2).replace(".", ",") + " €";
}

// Affiche une carte produit dans la section #products
function displayProduct(product) {
  const section = document.getElementById("products");

  // Chaque carte est un lien vers la page produit, avec l'id dans l'URL
  section.innerHTML += `
    <a class="product-card" href="product.html?id=${product._id}">
      <img src="${product.imageUrl}" alt="${product.name}">
      <h2>${product.name}</h2>
      <p>${formatPrice(product.price)}</p>
    </a>
  `;
}

// Récupère la liste des caméras depuis l'API puis les affiche
function getProducts() {
  fetch(API_URL)
    .then(function (response) {
      // Convertit le corps de la réponse (JSON) en tableau JS
      return response.json();
    })
    .then(function (products) {
      // Affiche chaque caméra du tableau
      for (const product of products) {
        displayProduct(product);
      }
    })
    .catch(function (error) {
      // Affiche un message si l'API ne répond pas
      console.error("Erreur lors de la récupération des produits :", error);
      document.getElementById("products").textContent =
        "Impossible de charger les produits. Vérifiez que le serveur est lancé.";
    });
}

// Lancement au chargement de la page
getProducts();