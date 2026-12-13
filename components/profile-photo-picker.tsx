"use client"

import { ChangeEvent, useEffect, useMemo, useRef } from "react"
import { Camera, ImagePlus, Trash2, UserRound } from "lucide-react"

function formatFileSize(bytes: number) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ProfilePhotoPicker({
    id,
    file,
    imageUrl = "",
    name = "",
    disabled = false,
    allowUpload = true,
    hint,
    onFileChange,
    onImageClear,
}: {
    id: string
    file: File | null
    imageUrl?: string
    name?: string
    disabled?: boolean
    allowUpload?: boolean
    hint?: string
    onFileChange: (file: File | null) => void
    onImageClear?: () => void
}) {
    const inputRef = useRef<HTMLInputElement>(null)
    const objectUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file])

    useEffect(() => {
        if (!objectUrl) return
        return () => URL.revokeObjectURL(objectUrl)
    }, [objectUrl])

    useEffect(() => {
        if (!file && inputRef.current) inputRef.current.value = ""
    }, [file])

    const preview = objectUrl || imageUrl
    const initial = name.trim().charAt(0).toUpperCase()
    const hasPhoto = Boolean(file || imageUrl)

    function removePhoto() {
        onFileChange(null)
        onImageClear?.()
        if (inputRef.current) inputRef.current.value = ""
    }

    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        onFileChange(event.target.files?.[0] || null)
    }

    return (
        <div className={disabled ? "photo-picker photo-picker-disabled" : "photo-picker"}>
            <span className="photo-picker-preview">
                {preview ? (
                    // Preview may be a local blob URL or a remote profile image.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="" src={preview} />
                ) : initial ? (
                    <span className="photo-picker-initial">{initial}</span>
                ) : (
                    <UserRound aria-hidden="true" size={27} />
                )}
                <span className="photo-picker-badge"><Camera size={14} /></span>
            </span>
            <div className="photo-picker-body">
                <div className="photo-picker-title"><strong>Profile photo</strong><span>Optional</span></div>
                <p>{hint || "A friendly face helps people recognise you. JPG, PNG or WebP, up to 4 MB."}</p>
                <div className="photo-picker-actions">
                    {allowUpload && (
                        <button className="button button-outline button-small" disabled={disabled} onClick={() => inputRef.current?.click()} type="button">
                            <ImagePlus size={15} /> {file ? "Choose another" : hasPhoto ? "Change photo" : "Choose photo"}
                        </button>
                    )}
                    {hasPhoto && (
                        <button className="photo-picker-remove" disabled={disabled} onClick={removePhoto} type="button">
                            <Trash2 size={14} /> Remove
                        </button>
                    )}
                </div>
                {file && <small className="photo-picker-file">{file.name} · {formatFileSize(file.size)}</small>}
            </div>
            <input accept="image/*" aria-label="Choose profile photo" className="photo-picker-input" id={id} onChange={handleFileChange} ref={inputRef} type="file" />
        </div>
    )
}
