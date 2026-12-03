import "dotenv/config";

const BASE = process.env.APCA_BASE_URL || "https://paper-api.alpaca.markets";
const H = {
  "APCA-API-KEY-ID": process.env.APCA_API_KEY_ID,
  "APCA-API-SECRET-KEY": process.env.APCA_API_SECRET_KEY,
};

async function testAPI() {
  console.log(`\nTesting Alpaca API connection...`);
  console.log(`API Endpoint: ${BASE}`);
  console.log(`API Key present: ${!!process.env.APCA_API_KEY_ID}`);
  console.log(`Secret Key present: ${!!process.env.APCA_API_SECRET_KEY}\n`);

  if (!process.env.APCA_API_KEY_ID || !process.env.APCA_API_SECRET_KEY) {
    console.error("❌ MISSING CREDENTIALS");
    console.error("APCA_API_KEY_ID or APCA_API_SECRET_KEY not found in .env");
    process.exit(1);
  }

  try {
    console.log("Calling /v2/clock...");
    const res = await fetch(BASE + "/v2/clock", {
      headers: { ...H, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000),
    });

    const text = await res.text();
    let j;
    try {
      j = JSON.parse(text);
    } catch {
      j = { raw: text };
    }

    if (res.ok) {
      console.log("✅ SUCCESS - Connected to Alpaca API\n");
      console.log("Market Status:");
      console.log(`  Timestamp: ${j.timestamp}`);
      console.log(`  Is Open: ${j.is_open}`);
      console.log(`  Next Open: ${j.next_open}`);
      console.log(`  Next Close: ${j.next_close}`);
      process.exit(0);
    } else {
      console.error(`❌ API returned ${res.status}: ${text.slice(0, 200)}\n`);
      console.error("Response body:", JSON.stringify(j, null, 2));
      process.exit(1);
    }
  } catch (e) {
    console.error(`❌ FAILED - Network error: ${e.message}`);
    process.exit(1);
  }
}

testAPI();
