
export default async function handler(req, res) {
  try {
    const query = String(req.query.q || "").trim();
    const limit = Math.min(
      20,
      Math.max(1, Number(req.query.limit) || 10)
    );

    if (!query) {
      return res.status(400).json({
        error: "Please provide a search query."
      });
    }

    const clientId = process.env.EBAY_CLIENT_ID;
    const clientSecret = process.env.EBAY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return res.status(500).json({
        error: "eBay API credentials are not configured."
      });
    }

    // Get eBay access token
    const credentials = Buffer.from(
      `${clientId}:${clientSecret}`
    ).toString("base64");

    const tokenResponse = await fetch(
      "https://api.ebay.com/identity/v1/oauth2/token",
      {
        method: "POST",
        headers: {
          "Authorization": `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body:
          "grant_type=client_credentials" +
          "&scope=https%3A%2F%2Fapi.ebay.com%2Foauth%2Fapi_scope"
      }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      throw new Error("eBay authentication failed.");
    }

    // Search eBay UK
    const searchURL = new URL(
      "https://api.ebay.com/buy/browse/v1/item_summary/search"
    );

    searchURL.searchParams.set("q", query);
    searchURL.searchParams.set("limit", String(limit));

    searchURL.searchParams.set(
      "filter",
      "buyingOptions:{FIXED_PRICE},itemLocationCountry:GB"
    );

    const searchResponse = await fetch(searchURL, {
      headers: {
        "Authorization": `Bearer ${tokenData.access_token}`,
        "X-EBAY-C-MARKETPLACE-ID": "EBAY_GB"
      }
    });

    const searchData = await searchResponse.json();

    if (!searchResponse.ok) {
      throw new Error("eBay product search failed.");
    }

    const items = (searchData.itemSummaries || []).map(item => ({
      title: item.title,
      price: Number(item.price?.value || 0),
      currency: item.price?.currency || "GBP",
      condition: item.condition || "Unknown",
      location: item.itemLocation?.city || "Unknown",
      url: item.itemWebUrl || ""
    }));

    return res.status(200).json({
      success: true,
      query,
      total: items.length,
      items,
      note: "These are active asking prices, not confirmed sold prices."
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
