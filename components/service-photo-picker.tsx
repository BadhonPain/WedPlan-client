"use client"

import { ChangeEvent, useEffect, useRef, useState } from "react"
import { Camera, Trash2, Plus } from "lucide-react"

export function ServicePhotoPicker({
    existingImages = [],
    onFileChange,
    onRemove,
    maxImages = 8,
    maxSizeMB = 4,
}: {
    existingImages: string[]
    onFileChange: (files: File[]) => void
    onRemove: (imageUrl: string) => void
    maxImages?: number
    maxSizeMB?: number
}) {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([])
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (!inputRef.current) return
        // Reset input value after change to allow re-selection
        const temp = inputRef.current.value
        inputRef.current.value = ""
        inputRef.current.value = temp
    }, [])

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files || [])
        // Filter by size
        const validFiles = files.filter(
            (file) => file.size <= maxSizeMB * 1024 * 1024,
        )
        if (validFiles.length > 0) {
            setSelectedFiles(prev => [...prev, ...validFiles])
        }
        onFileChange([...selectedFiles, ...validFiles])
    }

    // Remove a selected file from the preview
    const handleRemove = (index: number) => {
        const newSelected = selectedFiles.filter((_file: File) => _file !== selectedFiles[index])
        setSelectedFiles(newSelected)
        // Also remove corresponding preview URL - existing images are tracked by parent
        onRemove(existingImages[index] || "")
    }

    return (
        <div className="service-photo-picker">
            {/* Existing images grid */}
            {existingImages.length > 0 && (
                <div className="service-photo-grid">
                    {existingImages.map((url, idx) => (
                        <div
                            key={idx}
                            className="service-photo-preview"
                            style={{ backgroundImage: `url("${url}")` }}
                        >
                            <button
                                className="service-photo-remove"
                                onClick={() => handleRemove(idx)}
                                type="button"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* No existing images placeholder */}
            {existingImages.length === 0 && (
                <div className="service-photo-placeholder">
                    <Plus size={24} className="service-phooto-plus" />
                    <span>Add service photos</span>
                </div>
            )}

            {/* Add more photos section */}
            {existingImages.length < maxImages && (
                <div className="service-photo-add">
                    <button
                        className="service-photo-add-button"
                        onClick={() => inputRef.current?.click()}
                        type="button"
                    >
                        <Camera size={18} />
                        <span>{existingImages.length > 0 ? "Add more photos" : "Add photos"}</span>
                    </button>
                    <input
                        accept="image/*"
                        aria-label="Choose service photos"
                        className="service-photo-input"
                        id="service-photo-input"
                        onChange={handleFileChange}
                        ref={inputRef}
                        type="file"
                        multiple
                    />
                </div>
            )}

            {/* Selected files info */}
            {selectedFiles.length > 0 && (
                <div className="service-photo-selected">
                    <span>
                        {selectedFiles.length} file{selectedFiles.length > 1 && "s"} selected
                    </span>
                </div>
            )}
        </div>
    )
}