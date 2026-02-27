import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStoredListings, saveListing, updateListingUpvotes } from '../db';
import { reverseGeocode } from '../utils/geo';
import type { IftarListing } from '../types';
import IftarCard from '../components/IftarCard';
import MapViewer from '../components/MapViewer';
import AddIftarModal from '../components/AddIftarModal';
import TypingHeading from '../components/TypingHeading';

// Logo asset
import logoImg from '../assets/logo.png';

const HomePage: React.FC = () => {
    const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [listings, setListings] = useState<IftarListing[]>([]);

    const sarcasticTitles = [
        "আজ দাওয়াত কোথায়?",
        "ভাই, পেট তো একটাই।",
        "ফ্রি পাইলে আলকাতরাও মিষ্টি।",
        "ইফতারি না খুঁজে পড়তে বসেন।",
        "সওয়াব কামাবেন নাকি শুধু খাবেন?"
    ];

    useEffect(() => {
        const fetch = async () => {
            const data = await getStoredListings();
            setListings(data);
        };
        fetch();
    }, []);

    const applyFilters = () => {
        let f = [...listings];

        if (activeFilter === 'full-meal') f = f.filter(x => x.type?.toLowerCase().includes('full meal') || x.type?.toLowerCase().includes('biriyani') || x.type?.toLowerCase().includes('khichuri'));
        if (activeFilter === 'dates') f = f.filter(x => x.type?.toLowerCase().includes('dates'));
        if (activeFilter === 'daily') f = f.filter(x => x.isDaily);

        if (search) {
            const q = search.toLowerCase();
            f = f.filter(x =>
                x.landmark.toLowerCase().includes(q) ||
                x.notes?.toLowerCase().includes(q) ||
                x.type?.toLowerCase().includes(q)
            );
        }
        return f;
    };

    const filteredListings = applyFilters();

    const handlePost = async (data: any) => {
        // Reverse geocode to get a human-readable address
        let address: string | undefined;
        try {
            const result = await reverseGeocode(data.lat, data.lng);
            if (result) address = result;
        } catch { /* ignore */ }

        const newListing: IftarListing = {
            id: Date.now().toString(),
            landmark: data.landmark,
            address,
            mapUrl: data.mapUrl,
            lat: data.lat,
            lng: data.lng,
            type: data.type,
            contact: data.contact,
            notes: data.notes,
            upvotes: 0,
            createdAt: new Date().toISOString(),
            isDaily: data.isDaily
        };
        await saveListing(newListing);
        setListings([newListing, ...listings]);
        setIsModalOpen(false);
    };

    const handleUpvote = async (id: string) => {
        await updateListingUpvotes(id, 1);
        // Optimistic update in UI
        setListings(prev => prev.map(l => l.id === id ? { ...l, upvotes: l.upvotes + 1 } : l));
    };

    return (
        <div className="wrap">
            <nav>
                <a className="logo" href="#">
                    <img src={logoImg} alt="IftarKothay Logo" style={{ height: '40px' }} />
                    <div style={{ marginLeft: '-4px' }}>
                        <div className="logo-text" style={{ color: 'var(--primary)' }}>IftarKothay</div>
                        <span className="logo-sub">আজ ইফতার কোথায়?</span>
                    </div>
                </a>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <Link to="/calendar" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--ink)', textDecoration: 'none' }}>ক্যালেন্ডার</Link>
                    <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
                        <span>＋</span> সওয়াব কামাবেন? জানান
                    </button>
                </div>
            </nav>

            <section className="hero">
                <div className="hero-eyebrow">রমজান ১৪৪৭ · ঢাকা, বাংলাদেশ</div>
                <TypingHeading phrases={sarcasticTitles} />
                <p>সার্চ ছাড়াই কি ইফতার পাওয়া যাবে? খবর দেন আর খবর নেন।</p>
                <div className="search-bar">
                    <input
                        type="text"
                        style={{ paddingLeft: '24px' }}
                        placeholder="মসজিদের নাম বা লোকেশন দিয়ে সার্চ করেন…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <button>খবর দেন</button>
                </div>
                <div className="stats-strip">
                    <div className="stat">
                        <div className="stat-num">{listings.length}</div>
                        <div className="stat-label">Total Mosques</div>
                    </div>
                    <div className="stat">
                        <div className="stat-num">{listings.filter(l => l.isDaily).length}</div>
                        <div className="stat-label">Daily Spots</div>
                    </div>
                    <div className="stat">
                        <div className="stat-num">∞</div>
                        <div className="stat-label">Empty Stomachs</div>
                    </div>
                </div>
            </section>

            <main className="main">
                <div className="filter-row">
                    <span className="filter-label">ফিল্টার:</span>
                    <button className={`chip ${activeFilter === 'all' ? 'active' : ''} `} onClick={() => setActiveFilter('all')}>সব</button>
                    <button className={`chip ${activeFilter === 'full-meal' ? 'active' : ''} `} onClick={() => setActiveFilter('full-meal')}>ভরপেট খাবার</button>
                    <button className={`chip ${activeFilter === 'dates' ? 'active' : ''} `} onClick={() => setActiveFilter('dates')}>খেজুর ও পানি</button>
                    <button className={`chip ${activeFilter === 'daily' ? 'active' : ''} `} onClick={() => setActiveFilter('daily')}>প্রতিদিন</button>
                    <div className="view-toggle">
                        <button className={`view - btn ${viewMode === 'list' ? 'active' : ''} `} onClick={() => setViewMode('list')}>List</button>
                        <button className={`view - btn ${viewMode === 'map' ? 'active' : ''} `} onClick={() => setViewMode('map')}>Map</button>
                    </div>
                </div>

                <div className="section-head">
                    <div className="section-title">
                        <div className="live-dot"></div>আজকের ইফতার লোকেশন
                    </div>
                    <span className="section-count">{filteredListings.length} টা পাওয়া গেছে</span>
                </div>

                {viewMode === 'list' ? (
                    <div className="cards-grid">
                        {filteredListings.length > 0 ? (
                            filteredListings.map(listing => (
                                <IftarCard
                                    key={listing.id}
                                    listing={listing}
                                    onUpvote={() => handleUpvote(listing.id)}
                                />
                            ))
                        ) : (
                            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                                <div style={{ fontSize: '48px', opacity: '.35', marginBottom: '16px' }}>Searching...</div>
                                <div style={{ fontFamily: 'Amiri,serif', fontSize: '20px', color: 'var(--ink)', marginBottom: '8px' }}>কেউ এখনো পোস্ট করে নাই!</div>
                                <div style={{ fontSize: '14px', lineHeight: '1.6' }}>অপেক্ষা না করে নিজেই একটা লোকেশন পোস্ট করে দেন।<br />পুণ্য হবে, ভাই।</div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ marginBottom: '24px' }}>
                        <MapViewer listings={filteredListings} />
                    </div>
                )}
            </main>

            <footer>
                <strong>"আগে আসলে আগে পাবেন, পরে আসলে পস্তাইবেন।"</strong><br /><br />
                IftarKothay — মানুষের কাছ থেকে মানুষের জন্য · কোনো অ্যাড নাই · লগইন লাগে না<br />
                Crafted by <strong>Rehan Aftab Utsho</strong> · IG: <a href="https://instagram.com/utshozxx" target="_blank" rel="noreferrer" style={{ color: 'inherit', fontWeight: 600 }}>@utshozxx</a><br />
                শেয়ার দিন: <strong>WhatsApp</strong> · <strong>Facebook</strong><br /><br />
                <span style={{ opacity: 0.7, fontStyle: 'italic', fontSize: '13px' }}>জা বেটা পড়তে বস</span>
            </footer>

            {isModalOpen && <AddIftarModal onClose={() => setIsModalOpen(false)} onPost={handlePost} />}
        </div>
    );
};

export default HomePage;
