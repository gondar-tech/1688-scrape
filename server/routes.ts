import type { Express } from "express";
import { type Server } from "http";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/search", async (req, res) => {
    try {
      const query = req.body.query as string;
      const type = req.body.type as "text" | "image";
      const page = parseInt(req.body.page as string) || 1;
      if (!query || !type) {
        return res.status(400).json({ error: "Missing query or type parameter" });
      }

      let products = [];

      if (type === "text") {
        const productsData = await fetch(
          `http://api.tmapi.top/1688/search/items?apiToken=${process.env.TMAPI_KEY}&keyword=${encodeURIComponent(query)}&page=${page}`
        );
        const productsJson = await productsData.json();
        products = productsJson.data.items || [];
      } else {
        const formData = new FormData();
        formData.append('image', query);

        const uploadImageResponse = await fetch(
          `https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`,
          {
            method: "POST",
            body: formData,
          }
        );

        const uploadImageData = await uploadImageResponse.json();
        if (!uploadImageData?.success) {
          throw new Error(`Upload failed: ${uploadImageData}`);
        }

        const convertUrlResponse = await fetch(
          `http://api.tmapi.top/1688/tools/image/convert_url?apiToken=${process.env.TMAPI_KEY}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ url: uploadImageData.data.url } ),
          }
        );
        const convertUrlJson = await convertUrlResponse.json();
        const convertedUrl = convertUrlJson.data.image_url;
        
        const productsData = await fetch(
          `http://api.tmapi.top/1688/search/image?apiToken=${process.env.TMAPI_KEY}&img_url=${encodeURIComponent(convertedUrl)}&page=${page}`
        );
        const productsJson = await productsData.json();
        products = productsJson.data.items || [];
      }

      const detailedProducts = await Promise.all(products.map(async (item: any) => {
        const productResponse = await fetch(
          `http://api.tmapi.top/1688/item_detail?apiToken=${process.env.TMAPI_KEY}&item_id=${item.item_id}`
        )
        const productDetail = await productResponse.json();
        
        const categoryResponse = await fetch(
          `http://api.tmapi.top/1688/category/info?apiToken=${process.env.TMAPI_KEY}&cat_id=${productDetail.data.category_id}`
        );
        const categoryData = await categoryResponse.json();
        const categoryName = categoryData.data.name_en || "Uncategorized";

        return {
          ...productDetail.data,
          img: item.img,
          goods_score: item.goods_score,
          category: categoryName
        }
      }));

      res.json(detailedProducts);
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  return httpServer;
}
