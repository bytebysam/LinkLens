import { useEffect, useMemo, useState, type FormEvent, type CSSProperties } from 'react'

type ImageResult = {
    imageUrl: string
    previewUrl?: string
    altText: string
    title: string
    sourcePageUrl: string
    width: number | null
    height: number | null
    engine?: string
}

type SearchResponse = {
    query: string
    totalImages: number
    images: ImageResult[]
    provider: string
    error?: string
}

type Orientation = 'all' | 'landscape' | 'portrait' | 'square'

const API = 'http://localhost:8080'
const examples = ['Amitabh Bachchan', 'BMW M4', 'Breaking Bad', 'Interstellar']

const styles: Record<string, CSSProperties> = {
    page: {
        display: 'grid',
        gap: 22,
        color: '#172554',
        paddingBottom: 30,
    },
    hero: {
        padding: '34px',
        borderRadius: 20,
        background: 'linear-gradient(135deg, #ffffff 0%, #eff6ff 65%, #fce7f3 100%)',
        border: '1px solid #dbeafe',
        boxShadow: '0 12px 35px rgba(37, 99, 235, 0.08)',
    },
    eyebrow: {
        color: '#2563eb',
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: 1.7,
        marginBottom: 12,
    },
    heading: {
        color: '#172554',
        fontSize: 'clamp(26px, 3vw, 35px)',
        letterSpacing: '-0.8px',
        margin: '0 0 10px',
    },
    description: {
        color: '#526582',
        fontSize: 14,
        lineHeight: 1.7,
        maxWidth: 680,
        margin: '0 0 24px',
    },
    form: {
        display: 'flex',
        gap: 10,
        flexWrap: 'wrap',
        maxWidth: 900,
    },
    input: {
        flex: '1 1 330px',
        minWidth: 0,
        padding: '15px 17px',
        border: '1px solid #93c5fd',
        borderRadius: 11,
        background: '#ffffff',
        color: '#172554',
        fontSize: 14,
        outline: 'none',
        boxShadow: '0 4px 14px rgba(37, 99, 235, 0.06)',
    },
    searchButton: {
        padding: '14px 23px',
        border: 0,
        borderRadius: 11,
        background: 'linear-gradient(110deg, #2563eb, #4f46e5 60%, #db2777)',
        color: '#ffffff',
        fontWeight: 800,
        fontSize: 13,
        cursor: 'pointer',
        boxShadow: '0 6px 17px rgba(79, 70, 229, 0.2)',
    },
    panel: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 16,
        padding: 22,
        boxShadow: '0 7px 23px rgba(30, 64, 175, 0.045)',
    },
    card: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 14,
        overflow: 'hidden',
        minWidth: 0,
        boxShadow: '0 6px 20px rgba(30, 64, 175, 0.07)',
    },
    imageArea: {
        height: 220,
        width: '100%',
        display: 'grid',
        placeItems: 'center',
        background: 'linear-gradient(145deg, #eff6ff, #fce7f3)',
        overflow: 'hidden',
        cursor: 'zoom-in',
        border: 0,
        padding: 0,
    },
    image: {
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        display: 'block',
    },
    cardContent: {
        padding: 15,
    },
    primaryButton: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '9px 12px',
        borderRadius: 8,
        background: '#2563eb',
        color: '#ffffff',
        border: '1px solid #2563eb',
        textDecoration: 'none',
        fontSize: 11,
        fontWeight: 750,
    },
    secondaryButton: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '9px 12px',
        borderRadius: 8,
        background: '#fdf2f8',
        color: '#be185d',
        border: '1px solid #fbcfe8',
        textDecoration: 'none',
        fontSize: 11,
        fontWeight: 700,
        cursor: 'pointer',
    },
}

export default function ImageSearch() {
    const [query, setQuery] = useState('')
    const [searchedQuery, setSearchedQuery] = useState('')
    const [images, setImages] = useState<ImageResult[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [selectedImage, setSelectedImage] = useState<ImageResult | null>(null)
    const [brokenImages, setBrokenImages] = useState<string[]>([])
    const [fallbackImages, setFallbackImages] = useState<string[]>([])
    const [orientation, setOrientation] = useState<Orientation>('all')

    async function searchImages(term: string) {
        const keyword = term.trim()

        if (!keyword) {
            setError('Please enter something to search for.')
            return
        }

        setQuery(keyword)
        setError('')
        setImages([])
        setSelectedImage(null)
        setBrokenImages([])
        setFallbackImages([])
        setSearchedQuery('')
        setOrientation('all')
        setLoading(true)

        try {
            const response = await fetch(`${API}/api/images/search`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: keyword }),
            })

            const data: SearchResponse = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Image search failed.')
            }

            const results = Array.isArray(data.images) ? data.images : []

            setImages(results)
            setSearchedQuery(data.query || keyword)

            if (results.length === 0) {
                setError(`No matching results found for "${keyword}". Try another search phrase.`)
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Could not connect to the LinkLens backend.'
            )
        } finally {
            setLoading(false)
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void searchImages(query)
    }

    function handleImageError(image: ImageResult) {
        const preview = image.previewUrl || image.imageUrl

        if (preview !== image.imageUrl && !fallbackImages.includes(image.imageUrl)) {
            setFallbackImages(current => [...current, image.imageUrl])
            return
        }

        setBrokenImages(current =>
            current.includes(image.imageUrl)
                ? current
                : [...current, image.imageUrl]
        )
    }

    useEffect(() => {
        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') setSelectedImage(null)
        }

        window.addEventListener('keydown', closeOnEscape)
        return () => window.removeEventListener('keydown', closeOnEscape)
    }, [])

    const filteredImages = useMemo(() => {
        if (orientation === 'all') return images

        return images.filter(image => {
            if (!image.width || !image.height) return false

            if (orientation === 'landscape') return image.width > image.height
            if (orientation === 'portrait') return image.height > image.width

            return image.width === image.height
        })
    }, [images, orientation])

    function downloadLink(imageUrl: string) {
        return `${API}/api/images/download?url=${encodeURIComponent(imageUrl)}`
    }

    return (
        <div style={styles.page}>
            <section style={styles.hero}>
                <div style={styles.eyebrow}>LINKLENS / IMAGE DISCOVERY</div>

                <h2 style={styles.heading}>
                    Find exactly what you're looking for.
                </h2>

                <p style={styles.description}>
                    Discover images of celebrities, cars, movies, TV shows,
                    characters, places and more. Search with a keyword and
                    explore results from multiple image sources.
                </p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <input
                        type="text"
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                        placeholder="Search people, cars, movies, TV shows..."
                        aria-label="Search images"
                        maxLength={200}
                        required
                        style={styles.input}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.searchButton,
                            opacity: loading ? 0.65 : 1,
                            cursor: loading ? 'wait' : 'pointer',
                        }}
                    >
                        {loading ? 'Searching...' : 'Search images →'}
                    </button>
                </form>

                <div style={{
                    display: 'flex',
                    gap: 8,
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    marginTop: 17,
                }}>
                    <span style={{ color: '#64748b', fontSize: 11, fontWeight: 800 }}>
                        TRY SEARCHING:
                    </span>

                    {examples.map(term => (
                        <button
                            key={term}
                            type="button"
                            disabled={loading}
                            onClick={() => void searchImages(term)}
                            style={{
                                border: '1px solid #fbcfe8',
                                background: '#fff7fb',
                                color: '#9d174d',
                                borderRadius: 999,
                                padding: '7px 11px',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: 'pointer',
                            }}
                        >
                            {term}
                        </button>
                    ))}
                </div>

                <p style={{
                    color: '#64748b',
                    fontSize: 11,
                    margin: '15px 0 0',
                }}>
                    Searches are temporary. Images are downloaded directly to your device.
                </p>
            </section>

            {error && (
                <div
                    role="alert"
                    style={{
                        padding: 15,
                        borderRadius: 10,
                        color: '#9f1239',
                        background: '#fff1f2',
                        border: '1px solid #fecdd3',
                        fontSize: 13,
                    }}
                >
                    {error}
                </div>
            )}

            {loading && (
                <section style={{
                    ...styles.panel,
                    textAlign: 'center',
                    padding: '45px 20px',
                }}>
                    <h3 style={{ color: '#2563eb', marginBottom: 7 }}>
                        Searching image sources...
                    </h3>
                    <p style={{ color: '#64748b', fontSize: 13 }}>
                        Finding images matching "{query}".
                    </p>
                </section>
            )}

            {images.length > 0 && !loading && (
                <>
                    <section style={styles.panel}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 12,
                        }}>
                            <div>
                                <div style={{
                                    color: '#2563eb',
                                    fontSize: 10,
                                    fontWeight: 800,
                                    letterSpacing: 1.4,
                                    marginBottom: 6,
                                }}>
                                    IMAGE RESULTS
                                </div>

                                <h3 style={{
                                    color: '#172554',
                                    fontSize: 20,
                                    margin: '0 0 5px',
                                }}>
                                    Results for "{searchedQuery}"
                                </h3>

                                <p style={{
                                    color: '#64748b',
                                    fontSize: 12,
                                    margin: 0,
                                }}>
                                    Open the source webpage for context and usage information.
                                </p>
                            </div>

                            <span style={{
                                padding: '8px 13px',
                                borderRadius: 999,
                                background: '#eff6ff',
                                color: '#1d4ed8',
                                fontSize: 12,
                                fontWeight: 800,
                            }}>
                                {images.length} images found
                            </span>
                        </div>

                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 8,
                            marginTop: 18,
                        }}>
                            <span style={{
                                color: '#64748b',
                                fontSize: 11,
                                fontWeight: 750,
                                marginRight: 4,
                            }}>
                                Orientation:
                            </span>

                            {(['all', 'landscape', 'portrait', 'square'] as Orientation[]).map(option => {
                                const active = orientation === option

                                return (
                                    <button
                                        key={option}
                                        type="button"
                                        onClick={() => setOrientation(option)}
                                        style={{
                                            border: active ? '1px solid #2563eb' : '1px solid #dbeafe',
                                            background: active ? '#2563eb' : '#ffffff',
                                            color: active ? '#ffffff' : '#475569',
                                            borderRadius: 999,
                                            padding: '7px 11px',
                                            fontSize: 11,
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            textTransform: 'capitalize',
                                        }}
                                    >
                                        {option}
                                    </button>
                                )
                            })}

                            <span style={{
                                color: '#94a3b8',
                                fontSize: 11,
                                marginLeft: 'auto',
                            }}>
                                {filteredImages.length} shown
                            </span>
                        </div>
                    </section>

                    {filteredImages.length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))',
                            gap: 17,
                        }}>
                            {filteredImages.map((image, index) => {
                                const previewUrl = fallbackImages.includes(image.imageUrl)
                                    ? image.imageUrl
                                    : image.previewUrl || image.imageUrl

                                return (
                                    <article key={`${image.imageUrl}-${index}`} style={styles.card}>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedImage(image)}
                                            aria-label="Open image preview"
                                            style={styles.imageArea}
                                        >
                                            {!brokenImages.includes(image.imageUrl) ? (
                                                <img
                                                    src={previewUrl}
                                                    alt={image.altText || image.title || `Image ${index + 1}`}
                                                    loading="lazy"
                                                    referrerPolicy="no-referrer"
                                                    style={styles.image}
                                                    onError={() => handleImageError(image)}
                                                />
                                            ) : (
                                                <div style={{
                                                    color: '#64748b',
                                                    fontSize: 12,
                                                    textAlign: 'center',
                                                    padding: 18,
                                                }}>
                                                    <strong style={{ color: '#2563eb' }}>
                                                        Image unavailable
                                                    </strong>
                                                    <p>Try opening the original source.</p>
                                                </div>
                                            )}
                                        </button>

                                        <div style={styles.cardContent}>
                                            <div style={{
                                                color: '#1e293b',
                                                fontWeight: 750,
                                                fontSize: 13,
                                                lineHeight: 1.45,
                                                minHeight: 38,
                                                marginBottom: 7,
                                            }}>
                                                {image.title || image.altText || `Image ${index + 1}`}
                                            </div>

                                            <p style={{
                                                color: '#64748b',
                                                fontSize: 10,
                                                margin: '0 0 13px',
                                            }}>
                                                {image.width && image.height
                                                    ? `${image.width} × ${image.height} px`
                                                    : 'Dimensions unavailable'}
                                                {image.engine ? ` · ${image.engine}` : ''}
                                            </p>

                                            <div style={{
                                                display: 'flex',
                                                gap: 7,
                                                flexWrap: 'wrap',
                                            }}>
                                                <a
                                                    href={downloadLink(image.imageUrl)}
                                                    style={styles.primaryButton}
                                                >
                                                    ↓ Download original
                                                </a>

                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedImage(image)}
                                                    style={styles.secondaryButton}
                                                >
                                                    Preview
                                                </button>
                                            </div>

                                            {image.sourcePageUrl && (
                                                <a
                                                    href={image.sourcePageUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={{
                                                        display: 'inline-block',
                                                        color: '#2563eb',
                                                        fontSize: 10,
                                                        marginTop: 13,
                                                        textDecoration: 'none',
                                                        fontWeight: 650,
                                                    }}
                                                >
                                                    Open source webpage ↗
                                                </a>
                                            )}
                                        </div>
                                    </article>
                                )
                            })}
                        </div>
                    ) : (
                        <section style={{
                            ...styles.panel,
                            textAlign: 'center',
                            color: '#64748b',
                            fontSize: 13,
                        }}>
                            No images match this orientation. Select "All" to see every result.
                        </section>
                    )}
                </>
            )}

            {!loading && images.length === 0 && !error && (
                <section style={{
                    ...styles.panel,
                    textAlign: 'center',
                    padding: '45px 20px',
                }}>
                    <div style={{
                        display: 'inline-block',
                        padding: '9px 15px',
                        borderRadius: 999,
                        background: '#fdf2f8',
                        color: '#be185d',
                        fontSize: 11,
                        fontWeight: 800,
                        marginBottom: 13,
                    }}>
                        YOUR NEXT SEARCH STARTS HERE
                    </div>

                    <h3 style={{
                        color: '#172554',
                        margin: '0 0 8px',
                        fontSize: 20,
                    }}>
                        What do you want to see?
                    </h3>

                    <p style={{
                        color: '#64748b',
                        fontSize: 13,
                        lineHeight: 1.7,
                        margin: 0,
                    }}>
                        Search for a person, car, film, TV series, character, place or anything specific.
                    </p>
                </section>
            )}

            {selectedImage && (
                <div
                    role="presentation"
                    onClick={() => setSelectedImage(null)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 1000,
                        display: 'grid',
                        placeItems: 'center',
                        padding: 22,
                        background: 'rgba(15, 23, 42, 0.74)',
                        backdropFilter: 'blur(5px)',
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-label="Image preview"
                        onClick={event => event.stopPropagation()}
                        style={{
                            width: 'min(920px, 100%)',
                            maxHeight: '92vh',
                            overflow: 'auto',
                            background: '#ffffff',
                            border: '1px solid #dbeafe',
                            borderRadius: 18,
                            padding: 18,
                            boxShadow: '0 25px 80px rgba(15, 23, 42, 0.3)',
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: 15,
                            marginBottom: 13,
                        }}>
                            <div>
                                <div style={{
                                    color: '#2563eb',
                                    fontSize: 10,
                                    fontWeight: 800,
                                    letterSpacing: 1.2,
                                    marginBottom: 5,
                                }}>
                                    IMAGE PREVIEW
                                </div>

                                <h3 style={{
                                    color: '#172554',
                                    fontSize: 16,
                                    margin: 0,
                                }}>
                                    {selectedImage.title || 'Selected image'}
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedImage(null)}
                                aria-label="Close preview"
                                style={styles.secondaryButton}
                            >
                                Close ✕
                            </button>
                        </div>

                        <div style={{
                            display: 'grid',
                            placeItems: 'center',
                            background: '#f1f5f9',
                            borderRadius: 12,
                            overflow: 'hidden',
                            minHeight: 220,
                        }}>
                            <img
                                src={selectedImage.imageUrl}
                                alt={selectedImage.altText || selectedImage.title || 'Selected image'}
                                referrerPolicy="no-referrer"
                                style={{
                                    display: 'block',
                                    maxWidth: '100%',
                                    maxHeight: '67vh',
                                    objectFit: 'contain',
                                }}
                            />
                        </div>

                        <div style={{
                            display: 'flex',
                            gap: 9,
                            flexWrap: 'wrap',
                            marginTop: 14,
                        }}>
                            <a
                                href={downloadLink(selectedImage.imageUrl)}
                                style={styles.primaryButton}
                            >
                                ↓ Download original
                            </a>

                            {selectedImage.sourcePageUrl && (
                                <a
                                    href={selectedImage.sourcePageUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={styles.secondaryButton}
                                >
                                    Open source webpage ↗
                                </a>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}