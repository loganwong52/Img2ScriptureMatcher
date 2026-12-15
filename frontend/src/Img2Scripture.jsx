import { useState, useEffect } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'

const K_VALUE = 5

function Img2Scripture() {
    // Image uploading
    const [imageFile, setImageFile] = useState(null)
    const [previewURL, setPreviewURL] = useState(null)
    const [isDragging, setIsDragging] = useState(false)

    // Analyze image
    const [isDescribing, setIsDescribing] = useState(false)
    const [imageDescription, setImageDescription] = useState(null)

    // Search for the Top K similar Bible verses
    const [isSearching, setIsSearching] = useState(false)
    const [verses, setVerses] = useState(null)

    // Swap Translation Version
    const [translation, setTranslation] = useState('web')
    const [swappedVerses, setSwappedVerses] = useState(null)

    // For Communication Model to tell user about the similar verses
    const [interpretation, setInterpretation] = useState(null)
    const [isInterpreting, setIsInterpreting] = useState(false)

    // Whn you upload an image in general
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

    // When you upload a second, different image
    const handleFileChange = (e) => {
        setImageFile(e.target.files[0])
        setImageDescription(null)
        setVerses(null)
    }

    // Image deletion
    const handleRemove = () => {
        setImageFile(null)
        setImageDescription(null)
        setVerses(null)
    }

    // Allow drag & drop images
    const handleDragOver = (e) => {
        e.preventDefault()
        if (!isDescribing) setIsDragging(true)
    }
    const handleDragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }
    const handleDrop = (e) => {
        e.preventDefault()
        if (isDescribing) {
            return
        }
        setIsDragging(false)
        const dropped = e.dataTransfer.files[0]
        if (dropped && dropped.type.startsWith('image/')) {
            setImageFile(dropped)
            setImageDescription(null)
            setVerses(null)
        }
    }

    // Called when you click the "Describe Image" button
    const describeImage = async () => {
        if (!imageFile) {
            return
        }

        setIsDescribing(true)
        setImageDescription(null)
        setVerses(null)

        const formData = new FormData()
        formData.append('image', imageFile)

        try {
            // Send image to VLM & get description
            const descriptionRes = await axios.post('http://127.0.0.1:8000/api/describe/', formData)
            const description = descriptionRes.data.description
            setImageDescription(description)

        } catch (err) {
            setImageDescription(`Error: ${err.message}`)
        } finally {
            setIsDescribing(false)
        }
    }

    // Called when you click the "Find Similar Verses" button
    const findVerses = async () => {
        if (!imageDescription) {
            return
        }
        setIsSearching(true)
        setVerses(null)
        setSwappedVerses(null)

        try {
            // Send description to Embedding Model & Search Top k similar Verses
            const searchRes = await axios.post('http://127.0.0.1:8000/api/search/', {
                description: imageDescription,
                k: K_VALUE
            })
            setVerses(searchRes.data.results)

        } catch (err) {
            setVerses([{ book: 'Error', chapter: 0, verse: 0, text: err.message, similarity: 0, rank: 0 }])
        } finally {
            setIsSearching(false)
        }
    }

    // Called when you use the Dropdown menu to select the Bible translation version you want to read 
    const changeTranslation = async (newTranslation) => {
        setTranslation(newTranslation)
        if (!verses) {
            return
        }

        try {
            // Send the K_VALUE verses with their chapter, chapter #, and verse # to the GetBible API to get another translation for these verses 
            const res = await axios.post('http://127.0.0.1:8000/api/swap-trans-ver/', {
                translation: newTranslation,
                verses: verses,
            })
            // console.log('swap response:', res.data)
            setSwappedVerses(res.data.results)

        } catch (err) {
            console.error(err)
        }
    }

    const displayVerses = swappedVerses || verses

    // Called when you click the "Understand Verses" button
    const communicateVerses = async () => {
        if (!imageDescription || !verses) return
        setIsInterpreting(true)
        setInterpretation(null)

        try {
            console.log('sending verses:', verses)
            // Send image text description & K_VALUE verses to an LLM to get K_VALUE paragraphs explaining how the verses relate to the image
            const res = await axios.post('http://127.0.0.1:8000/api/communicate-verses/', {
                description: imageDescription,
                verses: verses,
            })
            setInterpretation(res.data.interpretation)
        } catch (err) {
            setInterpretation(`Error: ${err.message}`)
        } finally {
            setIsInterpreting(false)
        }
    }

    return (
        <div>
            <h1>Image to Scripture Matcher</h1>

            {/* Image Upload Section */}
            <div>
                <p>Click below to upload an image, or drag and drop an image, to find matching scripture</p>

                <label
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={(e) => { if (isDescribing) e.preventDefault() }}

                    style={{
                        position: 'relative',
                        display: 'block',
                        border: isDragging ? '2px dashed #4a90d9' : '2px dashed #999',
                        background: isDragging ? '#eef5ff' : 'transparent',
                        borderRadius: '8px',
                        padding: '3rem',
                        textAlign: 'center',
                        color: '#666',
                        cursor: isDescribing ? 'not-allowed' : 'pointer',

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

                    {isDescribing && (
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

                <button onClick={describeImage} disabled={!imageFile || isDescribing || isSearching}>
                    {isDescribing ? 'Describing...' : 'Describe Image'}
                </button>

                <button onClick={handleRemove} disabled={!imageFile || isDescribing}>Delete Image</button>
            </div>

            {/* Image Text Description Section */}
            <div>
                <h2>Image Description:</h2>
                <div
                    style={{
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '2rem',
                        color: '#999',
                        textAlign: 'center',
                    }}
                >
                    {isDescribing && <p>Describing image...</p>}

                    {!isDescribing && !imageDescription && <p>Text Description will appear here</p>}

                    {imageDescription && (
                        <div style={{ textAlign: 'left', color: '#ddd' }}>
                            <p>{imageDescription}</p>
                        </div>
                    )}
                </div>

                {!verses &&
                    <button onClick={findVerses} disabled={!imageDescription || isDescribing || isSearching}>
                        {isSearching ? 'Searching...' : 'Find Similar Verses'}
                    </button>
                }
            </div>

            {/* Find Scripture Section */}
            <div>
                <h2>Match Scripture:</h2>
                <div
                    style={{
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '2rem',
                        color: '#999',
                        textAlign: 'center',
                    }}
                >
                    {!displayVerses && !isSearching && <p>Relevant Bible verses will appear here</p>}
                    {imageDescription && isSearching && !displayVerses && <p>Searching the Bible...</p>}

                    {displayVerses &&
                        <select id="translation-dropdown" value={translation} onChange={(e) => changeTranslation(e.target.value)}>
                            <option value="akjv">American King James Version</option>
                            <option value="asv">American Standard Version</option>
                            <option value="basicenglish">Basic English Bible</option>
                            <option value="douayrheims">Douay-Rheims</option>
                            <option value="kjv">King James Version</option>
                            <option value="tyndale">Tyndale Bible</option>
                            <option value="wb">Webster's Bible</option>
                            <option value="weymouth">Weymouth New Testament</option>
                            <option value="web">World English Bible (default)</option>
                            <option value="wycliffe">Wycliffe Bible</option>
                            <option value="ylt">Young's Literal Translation</option>
                        </select>
                    }

                    {displayVerses && (
                        <div style={{ textAlign: 'left', color: '#ddd' }}>
                            <ul style={{ listStyle: 'none', padding: 0 }}>
                                {displayVerses.map(v => (
                                    <li key={`${v.book}-${v.chapter}-${v.verse}`} style={{ marginBottom: '1rem' }}>
                                        <span style={{ color: '#888', marginRight: '0.5rem' }}>{v.rank}.</span>
                                        <strong>{v.book} {v.chapter}:{v.verse}</strong>
                                        <p style={{ margin: '0.25rem 0 0' }}>{v.text}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>

            {/* Explain Scripture Section */}
            <div>
                <h2>What does this mean?</h2>
                <button
                    onClick={communicateVerses}
                    disabled={!verses || isInterpreting} //|| !!interpretation}
                >
                    {isInterpreting ? 'Generating explanation...' : 'Understand Verses'}
                </button>
                <div
                    style={{
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '2rem',
                        color: '#999',
                        textAlign: 'center',
                    }}
                >
                    {isInterpreting && <p>Loading explanation...</p>}

                    {!isInterpreting && !interpretation && <p>LLM generated explanation will appear here</p>}

                    {interpretation && (
                        <div style={{ textAlign: 'left', color: '#ddd', marginTop: '1rem', lineHeight: '1.6' }}>
                            <ReactMarkdown
                                components={{
                                    p: ({ children }) => <p style={{ margin: '0.75rem 0' }}>{children}</p>,
                                }}
                            >{interpretation}</ReactMarkdown>
                        </div>
                    )}
                </div>
            </div>

        </div >
    )
}

export default Img2Scripture