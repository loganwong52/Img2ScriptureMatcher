import { useState, useEffect } from 'react'
import axios from 'axios'

function Img2Scripture() {
    const [imageFile, setImageFile] = useState(null)
    const [previewURL, setPreviewURL] = useState(null)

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

    return (
        <div>
            <h1>Image to Scripture Matcher</h1>
            <p>Upload an image to find matching scripture</p>

            <label
                style={{
                    display: 'block',
                    border: '2px dashed #999',
                    borderRadius: '8px',
                    padding: '3rem',
                    textAlign: 'center',
                    color: '#666',
                    cursor: 'pointer',
                }}
            >

                {imageFile ? imageFile.name : 'Click to upload an image'}
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                />

                {/* Once an image's been uploaded, display it & its name */}
                {imageFile && <p>Selected: {imageFile.name}</p>}
                {previewURL &&
                    <img
                        src={previewURL}
                        alt={`Preview of ${imageFile.name}`}
                        style={{ maxWidth: '300px', marginTop: '1rem', borderRadius: '8px' }}
                    />
                }

            </label>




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
                Matching scriptures will appear here
            </div>

        </div >
    )

}

export default Img2Scripture