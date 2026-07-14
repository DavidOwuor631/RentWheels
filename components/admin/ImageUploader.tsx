"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X, ArrowLeft, ArrowRight, Loader2, Image as ImageIcon, Plus } from "lucide-react";

interface ImageUploaderProps {
    images: string[];
    onChange: (images: string[]) => void;
}

export function ImageUploader({ images, onChange }: ImageUploaderProps) {
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [manualUrl, setManualUrl] = useState("");

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            await uploadFiles(Array.from(e.dataTransfer.files));
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            await uploadFiles(Array.from(e.target.files));
        }
    };

    const uploadFiles = async (files: File[]) => {
        setUploading(true);
        setError(null);
        try {
            const formData = new FormData();
            files.forEach((file) => {
                formData.append("files", file);
            });

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to upload images");
            }

            onChange([...images, ...data.urls]);
        } catch (err: any) {
            console.error("Upload error:", err);
            setError(err.message || "Failed to upload files. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    const handleAddManualUrl = () => {
        if (manualUrl.trim()) {
            onChange([...images, manualUrl.trim()]);
            setManualUrl("");
            setError(null);
        }
    };

    const handleRemoveImage = (indexToRemove: number) => {
        onChange(images.filter((_, index) => index !== indexToRemove));
    };

    const handleMove = (index: number, direction: "left" | "right") => {
        const targetIndex = direction === "left" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= images.length) return;

        const updated = [...images];
        const temp = updated[index];
        updated[index] = updated[targetIndex];
        updated[targetIndex] = temp;
        onChange(updated);
    };

    return (
        <div className="space-y-6">
            {/* Image Preview Grid */}
            {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {images.map((url, index) => (
                        <div key={url + "-" + index} className="group relative border rounded-lg overflow-hidden aspect-video bg-muted shadow-sm flex flex-col justify-between">
                            <img src={url} alt={`Vehicle view ${index + 1}`} className="w-full h-full object-cover absolute inset-0 z-0" />
                            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center gap-2">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="icon"
                                    className="h-8 w-8 rounded-full"
                                    disabled={index === 0}
                                    onClick={() => handleMove(index, "left")}
                                    title="Move Left"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="icon"
                                    className="h-8 w-8 rounded-full"
                                    disabled={index === images.length - 1}
                                    onClick={() => handleMove(index, "right")}
                                    title="Move Right"
                                >
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="icon"
                                    className="h-8 w-8 rounded-full bg-red-600 hover:bg-red-700 text-white border-none"
                                    onClick={() => handleRemoveImage(index)}
                                    title="Remove Image"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                            
                            {/* Badges / Text overlay */}
                            <div className="relative z-20 p-2 flex justify-between items-start pointer-events-none">
                                {index === 0 ? (
                                    <span className="bg-primary text-primary-foreground text-xs font-semibold px-2 py-0.5 rounded shadow">
                                        Cover Image
                                    </span>
                                ) : (
                                    <span className="bg-background/80 backdrop-blur-sm text-foreground text-xs font-medium px-2 py-0.5 rounded shadow">
                                        View #{index + 1}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Drag & Drop Upload Zone */}
            <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors flex flex-col items-center justify-center gap-3 min-h-[160px] ${
                    dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/20 hover:border-primary/50"
                }`}
            >
                {uploading ? (
                    <>
                        <Loader2 className="h-10 w-10 text-primary animate-spin" />
                        <div>
                            <p className="text-sm font-medium">Uploading images...</p>
                            <p className="text-xs text-muted-foreground mt-1">Please wait while the assets are uploaded to the cloud.</p>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="p-3 bg-muted rounded-full text-muted-foreground group-hover:text-primary transition-colors">
                            <Upload className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium">
                                Drag & drop files here, or{" "}
                                <label className="text-primary hover:underline cursor-pointer">
                                    browse files
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                </label>
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">Supports PNG, JPG, JPEG, and WebP (max 5MB per file)</p>
                        </div>
                    </>
                )}
            </div>

            {/* Manual URL Input Fallback */}
            <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Or add direct image URL</label>
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <ImageIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="https://example.com/vehicle-image.jpg"
                            value={manualUrl}
                            onChange={(e) => setManualUrl(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Button type="button" variant="outline" onClick={handleAddManualUrl} className="flex gap-1 items-center">
                        <Plus className="h-4 w-4" /> Add
                    </Button>
                </div>
            </div>

            {error && (
                <div className="text-xs text-red-500 bg-red-50 border border-red-200 rounded p-3">
                    {error}
                </div>
            )}
        </div>
    );
}
