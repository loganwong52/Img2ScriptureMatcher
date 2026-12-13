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
        setResults(null)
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
        if (!isAnalyzing) setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        if (isAnalyzing) {
            return
        }
        setIsDragging(false)
        const dropped = e.dataTransfer.files[0]
        if (dropped && dropped.type.startsWith('image/')) {
            setImageFile(dropped)
        }
    }

    const analyzeImage = async (e) => {
        if (!imageFile) {
            return
        }

        setIsAnalyzing(true)
        setResults(null)

        const formData = new FormData()
        formData.append('image', imageFile)

        try {
            const res = await axios.post('http://127.0.0.1:8000/api/describe/', formData)
            setResults(res.data.description)

        } catch (err) {
            setResults(`Error: ${err.message}`)
        } finally {
            setIsAnalyzing(false)
        }
    }

    return (
        <div>
            <h1>Image to Scripture Matcher</h1>
            <p>Click below to upload an image, or drag and drop an image, to find matching scripture</p>

            <label
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={(e) => { if (isAnalyzing) e.preventDefault() }}

                style={{
                    position: 'relative',
                    display: 'block',
                    border: isDragging ? '2px dashed #4a90d9' : '2px dashed #999',
                    background: isDragging ? '#eef5ff' : 'transparent',
                    borderRadius: '8px',
                    padding: '3rem',
                    textAlign: 'center',
                    color: '#666',
                    cursor: isAnalyzing ? 'not-allowed' : 'pointer',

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

                {isAnalyzing && (
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(255, 255, 255, 0.7)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '8px',
                            fontWeight: 'bold',
                            color: '#333',
                        }}
                    >
                        Analyzing...
                    </div>
                )}

            </label>

            <button onClick={analyzeImage} disabled={!imageFile || isAnalyzing}>
                {isAnalyzing ? "Analyzing..." : "Analyze Image"}
            </button>

            <button onClick={handleRemove} disabled={!imageFile || isAnalyzing}>Delete Image</button>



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
                {/* {isAnalyzing
                    ? 'Analyzing image...'
                    : results
                        ? results.map(r => (
                            <div key={r.reference} style={{ textAlign: 'left', marginBottom: '1rem' }}>
                                <strong>{r.reference}</strong>
                                <p>{r.text}</p>
                            </div>
                        ))
                        : 'Matching scriptures will appear here'} */}
                {isAnalyzing
                    ? 'Analyzing image...'
                    : results
                        ? <p style={{ textAlign: 'left', color: '#ddd' }}>{results}</p>
                        : 'Text Description & Matching scriptures will appear here'}
            </div>

        </div >
    )

}

export default Img2Scripture