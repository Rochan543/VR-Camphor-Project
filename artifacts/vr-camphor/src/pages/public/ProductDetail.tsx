import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useGetProduct, getGetProductQueryKey, useAddCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Minus, Plus, ShoppingCart, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ? parseInt(params.id, 10) : 0;
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  
  const { data: product, isLoading } = useGetProduct(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProductQueryKey(id)
    }
  });

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  
  const addCartItem = useAddCartItem();

  useEffect(() => {
    if (product?.images?.[0]) {
      setSelectedImage(product.images[0]);
    }
    if (product?.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0].id);
    }
  }, [product]);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast({
        title: "Please login",
        description: "You need to be logged in to add items to your cart",
        action: <Button variant="outline" size="sm" onClick={() => setLocation("/login")}>Login</Button>
      });
      return;
    }

    addCartItem.mutate({
      data: {
        productId: id,
        variantId: selectedVariant || undefined,
        quantity
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to cart",
          description: `${quantity} x ${product?.name} added to your cart.`
        });
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: err.message || "Could not add item to cart"
        });
      }
    });
  };

  const currentVariant = product?.variants?.find(v => v.id === selectedVariant);
  const price = currentVariant ? currentVariant.price : (product?.price || 0);
  const discountPrice = currentVariant ? currentVariant.discountPrice : product?.discountPrice;
  const stock = currentVariant ? currentVariant.stock : (product?.stock || 0);

  return (
    <PublicLayout>
      <div className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <div className="space-y-4">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <div className="flex gap-4">
                <Skeleton className="h-20 w-20 rounded-md" />
                <Skeleton className="h-20 w-20 rounded-md" />
                <Skeleton className="h-20 w-20 rounded-md" />
              </div>
            </div>
            <div className="space-y-6">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-8 w-1/4" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        ) : !product ? (
          <div className="text-center py-20">
            <h2 className="text-2xl font-serif text-primary">Product Not Found</h2>
            <Button className="mt-4" onClick={() => setLocation("/products")}>Back to Products</Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            {/* Images */}
            <div className="space-y-4">
              <div className="aspect-square w-full rounded-2xl overflow-hidden bg-muted border border-border">
                {selectedImage ? (
                  <img src={selectedImage} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <img src="/images/product-camphor.png" alt={product.name} className="h-full w-full object-cover" />
                )}
              </div>
              
              {product.images && product.images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(img)}
                      className={`h-20 w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                        selectedImage === img ? 'border-primary' : 'border-transparent hover:border-primary/50'
                      }`}
                    >
                      <img src={img} alt={`${product.name} ${i}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col">
              {product.categoryName && (
                <span className="text-sm font-medium uppercase text-muted-foreground mb-2 tracking-wider">
                  {product.categoryName}
                </span>
              )}
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                {product.name}
              </h1>
              
              <div className="flex items-baseline gap-4 mb-6">
                <span className="font-bold text-3xl text-primary">₹{discountPrice || price}</span>
                {discountPrice && (
                  <span className="text-xl text-muted-foreground line-through">₹{price}</span>
                )}
                {product.onSale && (
                  <span className="ml-2 bg-destructive/10 text-destructive text-sm font-bold px-2 py-1 rounded">
                    ON SALE
                  </span>
                )}
              </div>

              {product.description && (
                <div className="prose prose-sm md:prose-base text-muted-foreground mb-8">
                  <p>{product.description}</p>
                </div>
              )}

              {/* Variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-medium text-foreground mb-3">Available Options</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant.id)}
                        className={`px-4 py-2 border rounded-md text-sm transition-colors ${
                          selectedVariant === variant.id 
                            ? 'border-primary bg-primary/5 text-primary font-medium' 
                            : 'border-border text-muted-foreground hover:border-primary/30'
                        }`}
                      >
                        {variant.color} {variant.size && `- ${variant.size}`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="mt-auto pt-6 border-t border-border">
                {stock > 0 ? (
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex items-center border border-input rounded-md h-12 w-32 shrink-0">
                      <button 
                        className="flex-1 flex justify-center items-center text-muted-foreground hover:text-primary transition-colors"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center font-medium">{quantity}</span>
                      <button 
                        className="flex-1 flex justify-center items-center text-muted-foreground hover:text-primary transition-colors"
                        onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    
                    <Button 
                      className="flex-1 h-12 text-lg bg-primary hover:bg-primary/90" 
                      onClick={handleAddToCart}
                      disabled={addCartItem.isPending}
                    >
                      {addCartItem.isPending ? (
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      ) : (
                        <ShoppingCart className="mr-2 h-5 w-5" />
                      )}
                      Add to Cart
                    </Button>
                  </div>
                ) : (
                  <div className="bg-muted p-4 rounded-md text-center">
                    <p className="text-muted-foreground font-medium">Currently out of stock</p>
                  </div>
                )}
                
                {stock > 0 && stock <= 5 && (
                  <p className="text-destructive text-sm mt-3 font-medium">Only {stock} items left in stock!</p>
                )}
              </div>
              
              <div className="mt-8 bg-muted/50 p-4 rounded-lg border border-border">
                <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  <span>100% Authentic Traditional Products</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  <span>Secure Payments</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}