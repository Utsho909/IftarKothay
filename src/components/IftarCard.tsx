import React from 'react';
import type { IftarListing } from '../types';

interface IftarCardProps {
    listing: IftarListing;
    onUpvote: () => void;
}

const formatDate = (iso: string) => {
    try {
        const d = new Date(iso);
        const now = new Date();
        const diffMs = now.getTime() - d.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 1) return 'এইমাত্র';
        if (diffMins < 60) return `${diffMins} মিনিট আগে`;
        const diffHrs = Math.floor(diffMins / 60);
        if (diffHrs < 24) return `${diffHrs} ঘন্টা আগে`;
        return d.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
        return '';
    }
};

const IftarCard: React.FC<IftarCardProps> = ({ listing, onUpvote }) => {
    const [isUpvoted, setIsUpvoted] = React.useState(false);

    const handleUpvoteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isUpvoted) {
            onUpvote();
            setIsUpvoted(true);
        }
    };

    const handleShare = async (e: React.MouseEvent) => {
        e.stopPropagation();
        const shareText = `আজকের ইফতার: ${listing.landmark} এ ${listing.type || 'ইফতার বিতরণ'} হচ্ছে।\nলোকেশন: ${listing.mapUrl}\n\n#IftarKothay #Ramadan`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'IftarKothay',
                    text: shareText,
                    url: listing.mapUrl
                });
            } catch (err) {
                console.log("Share failed:", err);
            }
        } else {
            // Fallback: Copy to clipboard
            try {
                await navigator.clipboard.writeText(shareText);
                alert("Copied share text to clipboard! Paste it on Facebook or WhatsApp.");
            } catch (err) {
                window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
            }
        }
    };

    const handleDirections = (e: React.MouseEvent) => {
        e.stopPropagation();
        let url = listing.mapUrl;
        if (url && !/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
        }
        window.open(url, '_blank');
    };

    const handleFBShare = (e: React.MouseEvent) => {
        e.stopPropagation();
        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(listing.mapUrl)}`;
        window.open(url, '_blank');
    };

    const handleWAShare = (e: React.MouseEvent) => {
        e.stopPropagation();
        const shareText = `আজকের ইফতার: ${listing.landmark} এ ${listing.type || 'ইফতার বিতরণ'} হচ্ছে।\nলোকেশন: ${listing.mapUrl}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
    };

    return (
        <div className="card">
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--ink)', lineHeight: 1.3 }}>
                        {listing.landmark}
                    </div>
                    {listing.address && (
                        <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                            {listing.address}
                        </div>
                    )}
                </div>
                {listing.isDaily && (
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--green)', background: 'rgba(31,119,54,0.08)', padding: '3px 8px', borderRadius: '100px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        Daily
                    </span>
                )}
            </div>

            {/* Type + Notes inline */}
            {listing.type && (
                <div style={{ fontSize: '13px', color: '#5a4a32', marginBottom: listing.notes ? '4px' : '12px' }}>
                    {listing.type}
                </div>
            )}
            {listing.notes && (
                <div className="card-note" style={{ marginBottom: '12px' }}>"{listing.notes}"</div>
            )}

            {/* Footer */}
            <div className="card-footer">
                <div className="card-actions">
                    <button
                        className={`card-action-btn ${isUpvoted ? 'liked' : ''}`}
                        onClick={handleUpvoteClick}
                        disabled={isUpvoted}
                    >
                        Helpful {listing.upvotes > 0 ? listing.upvotes : ''}
                    </button>
                    {/* Share Buttons */}
                    <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="card-action-btn" onClick={handleWAShare} title="WhatsApp Share">
                            WA
                        </button>
                        <button className="card-action-btn" onClick={handleFBShare} title="Facebook Share">
                            FB
                        </button>
                        <button className="card-action-btn" onClick={handleShare} title="Copy/Mobile Share">
                            🔗
                        </button>
                    </div>
                </div>
                <button className="directions-btn" onClick={handleDirections}>
                    Directions →
                </button>
            </div>

            {/* Timestamp */}
            <div style={{ fontSize: '11px', color: '#c4b49a', marginTop: '10px', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                {listing.createdAt ? formatDate(listing.createdAt) : ''}
            </div>
        </div>
    );
};

export default IftarCard;
