// Convertit un prix en centimes en texte en euros
function formatPrice(priceInCents) {
  return (priceInCents / 100).toFixed(2).replace(".", ",") + " €";
}

// Lit la commande enregistrée par la page panier
function getOrder() {
  const order = localStorage.getItem("order");
  return order ? JSON.parse(order) : null;
}

// Affiche le numéro de commande, le récapitulatif et le total
function displayConfirmation() {
  const order = getOrder();
  const section = document.getElementById("confirmation");

  // Aucune commande : la page a été ouverte directement
  if (!order || !order.orderId) {
    section.textContent = "Aucune commande en cours.";
    return;
  }

  section.innerHTML = `
    <p>Merci ${order.contact.firstName}, votre commande a bien été enregistrée.</p>
    <p>Numéro de commande : <strong>${order.orderId}</strong></p>
  `;

  for (const item of order.items) {
    section.innerHTML += `
      <article class="cart-item">
        <img src="${item.imageUrl}" alt="${item.name}">
        <div>
          <h2>${item.name}</h2>
          <p>Objectif : ${item.lens}</p>
          <p>${formatPrice(item.price)} × ${item.quantity}</p>
        </div>
      </article>
    `;
  }

  section.innerHTML += `<p><strong>Total : ${formatPrice(order.total)}</strong></p>`;

  // La commande est affichée : on la supprime pour ne pas la réafficher plus tard
  localStorage.removeItem("order");
}

// Affichage au chargement de la page
displayConfirmation();