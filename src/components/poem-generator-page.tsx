"use client";

import { useState, useMemo, useCallback, type DragEvent } from "react";
import Image from "next/image";
import { generatePoemFromPhoto } from "@/ai/flows/generate-poem-from-photo";
import { selectPoemStyle } from "@/ai/flows/select-poem-style";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { UploadCloud, Wand2, Copy, Download, ThumbsUp, ThumbsDown, X, RefreshCw } from "lucide-react";

const poemStyles = ['Free Verse', 'Haiku', 'Sonnet', 'Limerick', 'Ode', 'Ballad'];

export default function PoemGeneratorPage() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [poem, setPoem] = useState<string>("");
  const [poemStyle, setPoemStyle] = useState<string>(poemStyles[0]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<'like' | 'dislike' | null>(null);
  const { toast } = useToast();

  const handleFile = useCallback((file: File) => {
    if (!file || !file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Please upload an image file.",
      });
      return;
    }

    // For image preview
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    // For AI processing
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageDataUri(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Reset poem state
    setPoem("");
    setFeedback(null);
  }, [toast]);

  const handleDragEvent = (e: DragEvent<HTMLLabelElement>, entering: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(entering);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    handleDragEvent(e, false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleGeneratePoem = async (style: string) => {
    if (!imageDataUri) {
      toast({
        variant: "destructive",
        title: "No Image",
        description: "Please upload an image first.",
      });
      return;
    }

    setIsLoading(true);
    setPoem("");
    setFeedback(null);

    try {
      const result = await generatePoemFromPhoto({
        photoDataUri: imageDataUri,
        poemStyle: style,
      });
      setPoem(result.poem);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Could not generate a poem. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStyleChange = async (newStyle: string) => {
    setPoemStyle(newStyle);
    if (poem && imageDataUri) {
        setIsLoading(true);
        try {
            const result = await selectPoemStyle({
                photoDataUri: imageDataUri,
                poemStyle: newStyle,
                previousPoem: poem
            });
            setPoem(result.poem);
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Style Change Failed",
                description: "Could not adapt the poem to the new style. Please try again.",
            });
        } finally {
            setIsLoading(false);
        }
    }
  };
  
  const handleCopy = () => {
    navigator.clipboard.writeText(poem);
    toast({ title: "Copied!", description: "The poem has been copied to your clipboard." });
  };

  const handleDownloadPoem = () => {
    const blob = new Blob([poem], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "poem.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadImage = () => {
    if (!imagePreview) return;
    const a = document.createElement("a");
    a.href = imagePreview;
    a.download = "uploaded-image.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
    setImageDataUri(null);
    setPoem("");
    setFeedback(null);
  };

  const poemDisplay = useMemo(() => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-5/6" />
          <Skeleton className="h-6 w-full" />
        </div>
      );
    }
    if (poem) {
      return (
        <Card className="shadow-md">
          <CardHeader>
             <CardTitle className="font-headline text-2xl">Your Verse</CardTitle>
             <CardDescription>You can edit the poem directly in the text area below.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={poem}
              onChange={(e) => setPoem(e.target.value)}
              className="min-h-[250px] font-body text-base bg-background/50"
              placeholder="Your poem will appear here..."
            />
          </CardContent>
          <CardFooter className="flex-wrap gap-2 justify-between">
            <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy}><Copy className="mr-2 h-4 w-4" />Copy</Button>
                <Button variant="outline" size="sm" onClick={handleDownloadPoem}><Download className="mr-2 h-4 w-4" />Download Poem</Button>
            </div>
            <div className="flex items-center gap-1">
                <Button variant={feedback === 'like' ? 'secondary' : 'ghost'} size="icon" onClick={() => setFeedback('like')} className="rounded-full h-9 w-9">
                    <ThumbsUp className="h-4 w-4"/>
                </Button>
                <Button variant={feedback === 'dislike' ? 'secondary' : 'ghost'} size="icon" onClick={() => setFeedback('dislike')} className="rounded-full h-9 w-9">
                    <ThumbsDown className="h-4 w-4"/>
                </Button>
            </div>
          </CardFooter>
        </Card>
      );
    }
    return null;
  }, [isLoading, poem, feedback, handleCopy, handleDownloadPoem]);

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-2">
            {!imagePreview ? (
                <Card className={cn("transition-colors", isDragging && "border-primary ring-2 ring-primary bg-accent/50")}>
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl">Upload a Photo</CardTitle>
                        <CardDescription>Let your image inspire the muse.</CardDescription>
                    </CardHeader>
                    <CardContent>
                    <label
                        htmlFor="file-upload"
                        className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
                        onDragEnter={(e) => handleDragEvent(e, true)}
                        onDragLeave={(e) => handleDragEvent(e, false)}
                        onDragOver={(e) => handleDragEvent(e, true)}
                        onDrop={handleDrop}
                    >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                        <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground font-semibold font-sans">Click to upload or drag and drop</p>
                        <p className="text-xs text-muted-foreground font-sans">PNG, JPG, or WEBP</p>
                        </div>
                        <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files && handleFile(e.target.files[0])} />
                    </label>
                    </CardContent>
                </Card>
            ) : (
                <Card className="shadow-md">
                    <CardHeader>
                         <CardTitle className="font-headline text-2xl">Your Canvas</CardTitle>
                    </CardHeader>
                    <CardContent>
                    <div className="relative aspect-4/3 overflow-hidden rounded-lg">
                        <Image src={imagePreview} alt="Uploaded preview" layout="fill" objectFit="cover" data-ai-hint="user image" />
                        <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-8 w-8 rounded-full shadow-lg" onClick={handleRemoveImage}>
                            <X className="h-4 w-4"/>
                            <span className="sr-only">Remove Image</span>
                        </Button>
                    </div>
                    </CardContent>
                    <CardFooter>
                       <Button variant="outline" size="sm" onClick={handleDownloadImage}><Download className="mr-2 h-4 w-4" />Download Image</Button>
                    </CardFooter>
                </Card>
            )}
        </div>
        
        <div className="lg:col-span-3">
            {imagePreview ? (
                <div className="space-y-6">
                    <Card className="shadow-md">
                        <CardHeader>
                            <CardTitle className="font-headline text-2xl">Choose Your Style</CardTitle>
                            <CardDescription>Select a poetic form to shape the AI's creation.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Select value={poemStyle} onValueChange={handleStyleChange}>
                                <SelectTrigger className="w-full sm:w-[240px]">
                                    <SelectValue placeholder="Select a style" />
                                </SelectTrigger>
                                <SelectContent>
                                    {poemStyles.map(style => (
                                        <SelectItem key={style} value={style}>{style}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </CardContent>
                        <CardFooter>
                            <Button size="lg" onClick={() => handleGeneratePoem(poemStyle)} disabled={isLoading}>
                                {isLoading ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                {isLoading ? 'Generating...' : (poem ? 'Regenerate' : 'Generate Poem')}
                            </Button>
                        </CardFooter>
                    </Card>
                    {poemDisplay}
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                    <svg className="w-24 h-24 text-muted-foreground/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"></path>
                        <path d="M17 12a5 5 0 0 0-5-5"></path>
                    </svg>
                    <h2 className="mt-6 text-2xl font-headline font-semibold text-muted-foreground">The Page Awaits Your Vision</h2>
                    <p className="mt-2 text-muted-foreground">Upload a photo to begin the poetic journey.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
