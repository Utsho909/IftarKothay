import React, { useState } from 'react';
import { resolveCoordinates } from '../utils/geo';

interface AddIftarModalProps {
    onClose: () => void;
    onPost: (data: any) => void;
}

const AddIftarModal: React.FC<AddIftarModalProps> = ({ onClose, onPost }) => {
    const [landmark, setLandmark] = useState('');
    const [mapsLink, setMapsLink] = useState('');
    const [contact, setContact] = useState('');
    const [note, setNote] = useState('');
    const [error, setError] = useState<string | null>(null);

    const [types, setTypes] = useState<Set<string>>(new Set(['Dates & Water']));
    const [isDaily, setIsDaily] = useState(true);
    const [isResolving, setIsResolving] = useState(false);

    const toggleSet = (set: Set<string>, val: string, update: React.Dispatch<React.SetStateAction<Set<string>>>) => {
        const next = new Set(set);
        if (next.has(val)) {
            next.delete(val);
        } else {
            next.add(val);
        }
        update(next);
    };

    const handleSubmit = async () => {
        setError(null);
        if (!landmark || !mapsLink) {
            setError("মসজিদের নাম এবং গুগল ম্যাপ লিঙ্ক অবশ্যই দিতে হবে, ভাই।");
            return;
        }

        setIsResolving(true);

        // The master resolver handles ALL formats:
        // full URLs, short links (via proxy), raw coordinates, and geocoding by name
        const coords = await resolveCoordinates(mapsLink, landmark);

        setIsResolving(false);

        if (!coords) {
            setError("লোকেশন খুঁজে পাওয়া যাচ্ছে না। দয়া করে গুগল ম্যাপ থেকে সঠিক লিঙ্ক কপি করুন, অথবা সরাসরি স্থানাঙ্ক দিন (যেমন: 23.7, 90.3)।");
            return;
        }

        onPost({
            landmark,
            mapUrl: mapsLink,
            lat: coords.lat,
            lng: coords.lng,
            type: Array.from(types).join(', '),
            contact,
            notes: note,
            isDaily
        });
        onClose();
    };

    return (
        <div className="modal-overlay open" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
            <div className="modal">
                <div className="modal-header">
                    <div className="modal-title">সওয়াব লুটবেন? খবর দেন</div>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <div className="modal-body">
                    {error && (
                        <div style={{ background: '#fff5f5', color: '#e53e3e', padding: '12px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px', border: '1px solid #feb2b2' }}>
                            {error}
                        </div>
                    )}
                    <div className="form-group">
                        <label className="form-label">মসজিদের নাম / ল্যান্ডমার্ক *</label>
                        <input className="form-input" type="text" placeholder="যেমন: বাইতুল আমান মসজিদ, স্টার কাবাবের পাশে" value={landmark} onChange={e => { setLandmark(e.target.value); setError(null); }} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">গুগল ম্যাপ লিঙ্ক / স্থানাঙ্ক *</label>
                        <input className="form-input" type="url" placeholder="https://maps.google.com/… অথবা 23.7, 90.3" value={mapsLink} onChange={e => { setMapsLink(e.target.value); setError(null); }} />
                        <div className="form-hint">লিঙ্ক থেকে ম্যাপে লোকেশন বসানো হবে।</div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">কী কী পাওয়া যাবে?</label>
                        <div className="tag-picker">
                            {['Dates & Water', 'Light Snacks', 'Full Meal', 'Khichuri', 'Biriyani', 'Drinks'].map(tag => (
                                <div key={tag} className={`tag-option ${types.has(tag) ? 'selected' : ''}`} onClick={() => toggleSet(types, tag, setTypes)}>{tag}</div>
                            ))}
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Contact (optional)</label>
                        <input className="form-input" type="text" placeholder="ফোন নম্বর বা ফেসবুক লিঙ্ক" value={contact} onChange={e => setContact(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Short Note (optional)</label>
                        <textarea className="form-textarea" placeholder="যেমন: লাইন লম্বা হয়, আগে না আসলে পাবেন না, ভাই ভাই ঠেলাঠেলি করবেন না..." value={note} onChange={e => setNote(e.target.value)} />
                    </div>
                    <div className="form-group" onClick={() => setIsDaily(!isDaily)}>
                        <div className="daily-toggle">
                            <div><span>প্রতিদিন একই জায়গায় হবে?</span><small>একবার পোস্ট দিলে পুরা রমজান থাকবে</small></div>
                            <div className={`toggle ${isDaily ? 'on' : ''}`}></div>
                        </div>
                    </div>
                    <button className="submit-btn" onClick={handleSubmit} disabled={isResolving}>
                        {isResolving ? "ফেরেশতারা জায়গাটি খুঁজছে..." : "নেকি হাসিল করেন"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddIftarModal;
