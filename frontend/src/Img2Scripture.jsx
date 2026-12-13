
function Img2Scripture() {

    return (
        <div>
            <h1>Image to Scripture Matcher</h1>
            <p>Upload an image to find matching scripture</p>

            <div
                style={{
                    border: '2px dashed #999',
                    borderRadius: '8px',
                    padding: '3rem',
                    textAlign: 'center',
                    color: '#666',
                    cursor: 'pointer',
                }}
            >
                Image upload goes here
            </div>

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

        </div>
    )

}

export default Img2Scripture