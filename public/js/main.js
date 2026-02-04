const API_URL = "/api";

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
});

async function loadProducts() {
  const list = document.getElementById("auction-list");
  const spinner = document.getElementById("loading-spinner");

  try {
    const response = await fetch(`${API_URL}/products`);

    if (!response.ok) throw new Error("Failed to fetch data");

    const products = await response.json();

    // Hide spinner
    spinner.style.display = "none";
    list.innerHTML = "";

    if (products.length === 0) {
      list.innerHTML =
        '<div class="col-12 text-center text-muted">No auctions active at the moment.</div>';
      return;
    }

    products.forEach((product) => {
      const card = createAuctionCard(product);
      list.innerHTML += card;
    });
  } catch (error) {
    console.error(error);
    spinner.innerHTML = `<p class="text-danger">Error loading auctions: ${error.message}</p>`;
  }
}

function createAuctionCard(product) {
  // Determine badge color based on quality
  let badgeClass = "bg-secondary";
  if (product.quality?.toLowerCase().includes("a")) badgeClass = "bg-success";
  if (product.quality?.toLowerCase().includes("b"))
    badgeClass = "bg-warning text-dark";

  // Image fallback
  const image =
    product.image_url ||
    "https://via.placeholder.com/300x200?text=Arecanut+Lot";

  return `
        <div class="col-md-4 mb-4">
            <div class="card h-100">
                <img src="${image}" class="card-img-top" alt="${product.name}" style="height: 200px; object-fit: cover;">
                <div class="card-body d-flex flex-column">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="card-title mb-0">${product.name}</h5>
                        <span class="badge ${badgeClass}">${product.quality || "Standard"}</span>
                    </div>
                    
                    <p class="card-text text-muted small mb-3">Lot ID: #${product.id}</p>
                    
                    <div class="mt-auto">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <span class="text-muted">Current Bid</span>
                            <span class="price-text" id="price-${product.id}">₹${product.current_bid || product.base_price}</span>
                        </div>
                        
                        <div class="input-group">
                            <span class="input-group-text">₹</span>
                            <input type="number" class="form-control" id="bid-input-${product.id}" placeholder="Amount">
                            <button class="btn btn-success" onclick="placeBid(${product.id})">Bid</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function placeBid(productId) {
  const input = document.getElementById(`bid-input-${productId}`);
  const amount = input.value;

  if (!amount || amount <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  try {
    const btn = document.querySelector(
      `button[onclick="placeBid(${productId})"]`,
    );
    const originalText = btn.innerText;
    btn.innerText = "...";
    btn.disabled = true;

    const response = await fetch(`${API_URL}/bid`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, bidAmount: parseFloat(amount) }),
    });

    const data = await response.json();

    if (response.ok) {
      // Update UI
      document.getElementById(`price-${productId}`).innerText =
        `₹${data.newPrice}`;
      alert(data.message);
      input.value = ""; // Clear input
    } else {
      alert(data.error || "Failed to place bid");
    }

    btn.innerText = originalText;
    btn.disabled = false;
  } catch (error) {
    console.error(error);
    alert("Network error. Please try again.");
  }
}
