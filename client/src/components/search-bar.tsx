import { useState, useCallback, useEffect } from "react";
import { Search, Upload, X, Image as ImageIcon, Loader2, StopCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDropzone } from "react-dropzone";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  onSearch: (query: string, type: "text" | "image") => Promise<void>;
  stopSearch: () => void;
  isLoading?: boolean;
}

export function SearchBar({ onSearch, stopSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("keyword");
  const [preview, setPreview] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [buttonDisabled, setButtonDisabled] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      try {
        const reader = new FileReader();

        const base64Data: string = await new Promise((resolve, reject) => {
          reader.onloadend = () => {
            const result = reader.result as string;
            if (!result) return reject("Failed to read image");

            const cleanBase64 = result.includes(",")
              ? result.split(",")[1]
              : result;

            resolve(cleanBase64);
          };

          reader.onerror = () => reject("FileReader error");
          reader.readAsDataURL(file);
        });

        setBase64Image(base64Data);
        setPreview(URL.createObjectURL(file));
      } catch (err) {
        console.error("Image upload failed:", err);
      }
    },
    [],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpeg", ".jpg", ".webp"],
    },
    maxFiles: 1,
  });

  const handleTextSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLoading) {
      setButtonDisabled(true);
      stopSearch();
      return;
    }

    if (!query.trim()) return;

    try {
      await onSearch(query, "text");
    } catch (err) {
      console.error("Text search failed:", err);
    }
  };

  const handleImageSearch = async () => {
    if (isLoading) {
      setButtonDisabled(true);
      stopSearch();
      return;
    }

    if (!base64Image) return;

    try {
      await onSearch(base64Image, "image");
    } catch (err) {
      console.error("Image search failed:", err);
    }
  };

  useEffect(() => {
    if (!isLoading) {
      setButtonDisabled(false);
    }
  }, [isLoading]);

  return (
    <div className="w-full max-w-3xl mx-auto mb-8">
      <Tabs
        defaultValue="keyword"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="keyword">Keyword Search</TabsTrigger>
          <TabsTrigger value="image">Image Search</TabsTrigger>
        </TabsList>

        <TabsContent value="keyword">
          <form onSubmit={handleTextSearch} className="relative flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products (e.g., 'wireless headphones')"
                className="pl-9 h-12 text-lg shadow-sm"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 px-8"
              disabled={buttonDisabled}
            >
              {isLoading ? <StopCircle className="h-4 w-4 mr-2" /> : <Search className="h-4 w-4 mr-2" />}
              {isLoading ? "Stop" : "Search"}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="image">
          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all h-48 flex flex-col items-center justify-center gap-2",
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-accent/50",
              preview ? "border-solid border-primary/20 bg-accent/20" : "",
            )}
          >
            <input {...getInputProps()} />

            {preview ? (
              <div className="relative h-full w-full flex flex-col items-center justify-center gap-4">
                <img
                  src={preview}
                  alt="Preview"
                  className="max-h-[120px] max-w-full object-contain rounded-md"
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreview(null);
                      setBase64Image(null);
                    }}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleImageSearch();
                    }}
                    disabled={!base64Image || buttonDisabled}
                  >
                    {isLoading ? (
                      <>
                        <StopCircle className="h-4 w-4 mr-2" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4 mr-2" />
                        Search
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="h-12 w-12 rounded-full bg-accent flex items-center justify-center mb-2">
                  <Upload className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-medium text-lg">
                  Drag & drop an image or click to upload
                </h3>
                <p className="text-sm text-muted-foreground">
                  Supports JPG, PNG, WEBP
                </p>
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
