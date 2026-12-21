
export default async function handler(req, res) {
  const ebayConnected = Boolean(
    process.env.EBAY_CLIENT_ID &&
    process.env.EBAY_CLIENT_SECRET
  );

  const facebookConnected = Boolean(
    process.env.MARKETPLACE_PROVIDER_URL &&
    process.env.MARKETPLACE_PROVIDER_API_KEY
  );

  res.status(200).json({
    success: true,

    services: {
      ebay: {
        connected: ebayConnected,
        name: "eBay Browse API"
      },

      facebook: {
        connected: facebookConnected,
        name: "Facebook Marketplace provider"
      },

      scanner: {
        connected: false,
        interval: "30 minutes",
        message: "Scheduler not configured yet"
      }
    },

    settings: {
      location: "Bath, Somerset",
      radius: 30,
      minimumProfit: 50,
      categories: [
        "Electronics",
        "Cars & parts",
        "Tools",
        "Gaming",
        "Furniture"
      ]
    }
  });
}
