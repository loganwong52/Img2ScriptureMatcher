import { useState, useEffect } from 'react'
import axios from 'axios'

function Img2Scripture() {
    // Image uploading
    const [imageFile, setImageFile] = useState(null)
    const [previewURL, setPreviewURL] = useState(null)
    const [isDragging, setIsDragging] = useState(false)

    // Analyze image
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [results, setResults] = useState(null)

    // Image deletion
    const handleRemove = () => {
        setImageFile(null)
    }

    const handleFileChange = (e) => {
        setImageFile(e.target.files[0])
    }

    useEffect(() => {
        // if no image uploaded
        if (!imageFile) {
            setPreviewURL(null)
            return
        }

        // otherwise, a image file's been uploaded
        const url = URL.createObjectURL(imageFile)
        setPreviewURL(url)
        // cleanup
        return () => URL.revokeObjectURL(url)
    }, [imageFile])

    // allow drag and drop images
    const handleDragOver = (e) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        const dropped = e.dataTransfer.files[0]
        if (dropped && dropped.type.startsWith('image/')) {
            setImageFile(dropped)
        }
    }

    const analyzeImage = (e) => {
        setIsAnalyzing(true)

        setTimeout(() => {
            setResults([
                { reference: 'Psalm 23:1', text: 'The LORD is my shepherd; I shall not want.', score: 0.92 },
                { reference: 'John 10:11', text: 'I am the good shepherd...', score: 0.85 },
            ])
            setIsAnalyzing(false)
        }, 1500)
    }

    return (
        <div>
            <h1>Image to Scripture Matcher</h1>
            <p>Click below to upload an image, or drag and drop an image, to find matching scripture</p>

            <label
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}

                style={{
                    display: 'block',
                    border: isDragging ? '2px dashed #4a90d9' : '2px dashed #999',
                    background: isDragging ? '#eef5ff' : 'transparent',
                    borderRadius: '8px',
                    padding: '3rem',
                    textAlign: 'center',
                    color: '#666',
                    cursor: 'pointer',
                }}
            >

                {imageFile ? <p>Selected: {imageFile.name}</p> : 'Click to upload an image'}
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                />

                {/* Once an image's been uploaded, display it & its name */}
                {previewURL &&
                    <img
                        src={previewURL}
                        alt={`Preview of ${imageFile?.name ?? 'image'}`}
                        style={{ maxWidth: '300px', marginTop: '1rem', borderRadius: '8px' }}
                    />
                }

            </label>

            <button onClick={analyzeImage} disabled={!imageFile || isAnalyzing}>
                {isAnalyzing ? "Analyzing..." : "Analyze Image"}
            </button>

            <button onClick={handleRemove} disabled={!imageFile}>Delete Image</button>



            <h2>Results</h2>
            <div
                style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    padding: '2rem',
                    color: '#999',
                    textAlign: 'center',
                }}
            >
                {isAnalyzing
                    ? 'Analyzing image...'
                    : results
                        ? results.map(r => (
                            <div key={r.reference} style={{ textAlign: 'left', marginBottom: '1rem' }}>
                                <strong>{r.reference}</strong>
                                <p>{r.text}</p>
                            </div>
                        ))
                        : 'Matching scriptures will appear here'}
            </div>

        </div >
    )

}

export default Img2Scripture