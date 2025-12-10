import { useEffect, useRef, useState } from "react";
import { Layout } from "@/components/layout";
import { SearchBar } from "@/components/search-bar";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Folder, ChevronRight, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { Product } from "@/lib/product-types";
import ExcelJS from 'exceljs';

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [groupedProducts, setGroupedProducts] = useState<Record<string, Product[]>>({});
  const { toast } = useToast();

  const stopSearchRef = useRef(false);

  const handleSearch = async (query: string, type: "text" | "image") => {
    setIsLoading(true);
    setProducts([]);

    try {
      let currentPage = 1;
      while (!stopSearchRef.current) {
        const response = await apiRequest("POST", "/api/search", {
          query,
          type,
          page: currentPage,
        });
        
        if (!response.ok) {
          throw new Error(`Search failed with status ${response.status}`);
        }
        
        const pageData = await response.json();
        
        const pageProducts = Array.isArray(pageData) 
          ? pageData 
          : Object.values(pageData).flat() as Product[];
        
        if (pageProducts.length === 0) {
          break;
        }
        
        setProducts((prev) => [...prev, ...pageProducts]);
        currentPage++;
      }
    } catch (error) {
      if (!stopSearchRef.current) {
        toast({
          title: "Search Failed",
          description: "An error occurred while searching for products.",
        });
      }
    } finally {
      setIsLoading(false);
      stopSearchRef.current = false;
    }
  };

  useEffect(() => {
    const grouped: Record<string, Product[]> = {};
    products.forEach((product) => {
      if (!grouped[product.category]) {
        grouped[product.category] = [];
      }
      if (!grouped[product.category].some(p => p.item_id === product.item_id)) {
        grouped[product.category].push(product);
      }
    });
    setGroupedProducts(grouped);
  }, [products]);

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) {
      return "";
    }
    if (typeof value === "object" || Array.isArray(value)) {
      return JSON.stringify(value);
    }
    if (typeof value === "boolean") {
      return value ? "true" : "false";
    }
    return String(value);
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Products');
    
    worksheet.columns = [
      { header: 'Image', key: 'image', width: 20 },
      { header: 'Title', key: 'title', width: 40 },
      { header: 'Price', key: 'price', width: 12 },
      { header: 'Rating', key: 'rating', width: 8 }
    ];
    
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '366092' }
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
    
    const allGroups = Object.entries(groupedProducts);
    
    for (let i = 0; i < allGroups.length; i++) {
      const product = allGroups[i];

      let price = 0;
      let rating = 0;
      for (let j = 0; j < product[1].length; j++) {
        price += Number(product[1][j].price_info.price);
        rating += Number(product[1][j].goods_score);
      }
      price /= product[1].length;
      rating /= product[1].length;
      
      const formattedProduct = {
        title: formatValue(product[0]),
        price: formatValue(price),
        rating: formatValue(rating),
      };
      
      const row = worksheet.addRow(formattedProduct);

      row.height = 20;
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        cell.alignment = { vertical: 'top', wrapText: true };
      });
    }

    for (let i = 0; i < allGroups.length; i++) {
      const product = allGroups[i];
      const rowNumber = i + 2;
      
      if (product[1][0].img) {
        try {
          const response = await fetch(`${product[1][0].img}`);
          const imageBuffer = await response.arrayBuffer();
          
          const imageId = workbook.addImage({
            buffer: imageBuffer,
            extension: product[1][0].img.split('.').pop()?.toLowerCase() === 'png' ? 'png' : 'jpeg',
          });
          
          worksheet.addImage(imageId, `A${rowNumber}:A${rowNumber}`);
        } catch (error) {
          console.error(`Failed to add image for ${product[0]}:`, error);
        }
      }
    }
    
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = '1688-products-with-images.xlsx';
    link.click();
    
    toast({
      title: "Export Successful",
      description: "Product data with images has been downloaded.",
    });
    
  } catch (error) {
    toast({
      title: "Export Failed",
      description: "An error occurred while exporting data with images.",
      variant: "destructive",
    });
    console.error("Export error:", error);
  } finally {
      setExporting(false);
    }
  };

  const handleStopSearch = () => {
    stopSearchRef.current = true;
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Product Research</h1>
          <p className="text-muted-foreground text-lg">Search across millions of 1688 products with AI-powered precision.</p>
        </div>

        <SearchBar onSearch={handleSearch} stopSearch={handleStopSearch} isLoading={isLoading} />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">Categories Directories</span>
            <Badge variant="secondary" className="ml-2">{Object.entries(groupedProducts).length} Groups</Badge>
          </div>
          <Button disabled={exporting} onClick={handleExport} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
            <FileSpreadsheet className="h-4 w-4" />
            Export All Results
          </Button>
        </div>

        <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
          <Accordion type="multiple" className="w-full">
            {Object.entries(groupedProducts).map(([categoryName, items]) => (
              <AccordionItem key={categoryName} value={categoryName} className="border-b last:border-0">
                <AccordionTrigger className="px-6 py-4 hover:bg-accent/50 transition-colors group">
                  <div className="flex items-center gap-4 w-full">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <Folder className="h-5 w-5" />
                    </div>
                    <div className="text-left flex-1">
                      <h3 className="text-base font-semibold text-foreground">{categoryName}</h3>
                      <p className="text-sm text-muted-foreground">{items.length} items found</p>
                    </div>
                    {/* Preview avatars of first 3 items */}
                    <div className="flex -space-x-2 mr-4 hidden sm:flex">
                      {items.slice(0, 3).map((item) => (
                        <div key={item.item_id} className="h-8 w-8 rounded-full ring-2 ring-background overflow-hidden bg-muted">
                          <img src={item.img} alt="" className="h-full w-full object-cover" />
                        </div>
                      ))}
                      {items.length > 3 && (
                        <div className="h-8 w-8 rounded-full ring-2 ring-background bg-muted flex items-center justify-center text-[10px] font-medium">
                          +{items.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-2 bg-accent/5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-4">
                    {items.map((product) => (
                      <ProductCard key={product.item_id} product={product} />
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        
        {Object.entries(products).length === 0 && !isLoading && (
          <div className="text-center py-12 border-2 border-dashed rounded-xl bg-muted/20 mt-8">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Package className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">No products found</h3>
            <p className="text-muted-foreground">Try adjusting your search terms or checking different categories.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
