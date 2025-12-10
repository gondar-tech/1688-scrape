import { Product } from "@/lib/product-types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlayCircle, Box, BarChart3, Heart } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group border-border/60">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img 
          src={`${product.img}`} 
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.video_url && (
          <div className="absolute bottom-2 left-2">
            <div className="bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded-md flex items-center gap-1 text-xs">
              <PlayCircle className="h-3 w-3" />
              <span>Video</span>
            </div>
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
            {product.category}
          </Badge>
          <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
            ★ {product.goods_score}
          </div>
        </div>
        
        <h3 className="font-medium text-sm line-clamp-2 mb-3 h-10 leading-5" title={product.title}>
          {product.title}
        </h3>
        
        <div className="flex items-baseline gap-1 mb-3">
          <span className="text-xl font-bold text-primary">{product.price_info.price}</span>
        </div>
      </CardContent>
    </Card>
  );
}
