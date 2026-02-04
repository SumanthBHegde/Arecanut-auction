const db = require("../config/db.config");

const API_URL = "http://localhost:5000/api";
const TIMESTAMP = Date.now();
const FARMER_EMAIL = `farmer_${TIMESTAMP}@test.com`;
const TRADER_EMAIL = `trader_${TIMESTAMP}@test.com`;
const PASSWORD = "password123";

async function runTest() {
  try {
    console.log("--- STARTING INTEGRATION TEST ---");

    // 1. Register Users
    console.log("\n1. Registering Users...");
    await registerUser("Farmer Joe", FARMER_EMAIL, "farmer");
    await registerUser("Trader Tom", TRADER_EMAIL, "trader");

    // 2. Manually Approve Users (Bypass Admin)
    console.log("\n2. Approving Users in DB...");
    await db.query("UPDATE Users SET isApproved = 1 WHERE email IN (?, ?)", [
      FARMER_EMAIL,
      TRADER_EMAIL,
    ]);
    console.log("Users approved.");

    // 3. Login
    console.log("\n3. Logging in...");
    const farmerToken = await login(FARMER_EMAIL);
    const traderToken = await login(TRADER_EMAIL);
    console.log("Tokens received.");

    // 4. Farmer: Create Auction
    console.log("\n4. Farmer creating auction...");
    await createAuction(farmerToken);

    // 5. Trader: List and Bid
    console.log("\n5. Trader listing and bidding...");
    const products = await listProducts();
    if (products.length > 0) {
      const auctionId = products[0].id; // Just pick the first one
      const bidAmount = Number(products[0].current_bid) + 100;
      console.log(
        `Bidding on Auction ID ${auctionId} with amount ${bidAmount}`,
      );
      await placeBid(traderToken, auctionId, bidAmount);
    } else {
      console.error("No products found to bid on!");
    }

    // 6. Verify Stats
    console.log("\n6. Checking Stats...");
    await checkStats(farmerToken, "farmer");
    await checkStats(traderToken, "trader");

    console.log("\n--- TEST COMPLETED SUCCESSFULLY ---");
    process.exit(0);
  } catch (err) {
    console.error("\n!!! TEST FAILED !!!");
    console.error(err);
    process.exit(1);
  }
}

async function registerUser(name, email, role) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      password: PASSWORD,
      role,
      farmLocation: "Test Farm",
      apmcLicense: "LIC123",
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Register failed: ${JSON.stringify(data)}`);
  console.log(`Registered ${role}: ${email}`);
}

async function login(email) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Login failed: ${JSON.stringify(data)}`);
  return data.token;
}

async function createAuction(token) {
  const res = await fetch(`${API_URL}/farmer/create-auction`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: "Test Arecanut",
      location: "Shimoga",
      quality: "Grade A",
      quantity: 10,
      basePrice: 5000,
    }),
  });
  const data = await res.json();
  if (!res.ok)
    throw new Error(`Create Auction failed: ${JSON.stringify(data)}`);
  console.log("Auction created.");
}

async function listProducts() {
  const res = await fetch(`${API_URL}/products`);
  const data = await res.json();
  console.log(`Fetched ${data.length} products.`);
  return data;
}

async function placeBid(token, productId, amount) {
  const res = await fetch(`${API_URL}/bid`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ productId, bidAmount: amount }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Bid failed: ${JSON.stringify(data)}`);
  console.log(`Bid placed: ${JSON.stringify(data)}`);
}

async function checkStats(token, role) {
  const res = await fetch(`${API_URL}/stats/${role}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Stats failed: ${JSON.stringify(data)}`);
  console.log(`${role} Stats:`, data);
}

// Wait for server to start roughly
setTimeout(runTest, 2000);
