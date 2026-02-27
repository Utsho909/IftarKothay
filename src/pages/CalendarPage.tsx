import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, MapPin } from 'lucide-react';
import { RAMADAN_DATA_2026 } from '../data/ramadanData';
import TypingHeading from '../components/TypingHeading';

const CalendarPage: React.FC = () => {
    const [now, setNow] = useState(new Date());

    const sarcasticTitles = [
        "রমজান ক্যালেন্ডার ২০২৬",
        "সময় থাকতে আমল করেন।",
        "পড়তে না বসে এখানে কী?",
        "সেহরি আর ইফতারের খবর রাখেন তো?",
        "আপনার জন্য সঠিক সময়সূচি।"
    ];

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const todayStr = now.toISOString().split('T')[0];
    const todayData = RAMADAN_DATA_2026.find(d => d.date === todayStr);

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };

    const getNextEvent = () => {
        if (!todayData) return null;

        const [sH, sM] = todayData.sehri.split(':').map(Number);
        const [iH, iM] = todayData.maghrib.split(':').map(Number);

        const sehriTime = new Date(now);
        sehriTime.setHours(sH, sM, 0, 0);

        const iftarTime = new Date(now);
        iftarTime.setHours(iH, iM, 0, 0);

        if (now < sehriTime) {
            return { name: 'Sehri', time: sehriTime, label: 'সেহরি শেষ হতে বাকি' };
        } else if (now < iftarTime) {
            return { name: 'Iftar', time: iftarTime, label: 'ইফতারের বাকি' };
        } else {
            const tomorrowIndex = RAMADAN_DATA_2026.findIndex(d => d.date === todayStr) + 1;
            const tomorrowData = RAMADAN_DATA_2026[tomorrowIndex];
            if (tomorrowData) {
                const [nextSH, nextSM] = tomorrowData.sehri.split(':').map(Number);
                const nextSehri = new Date(now);
                nextSehri.setDate(nextSehri.getDate() + 1);
                nextSehri.setHours(nextSH, nextSM, 0, 0);
                return { name: 'Sehri', time: nextSehri, label: 'সেহরি শেষ হতে বাকি' };
            }
        }
        return null;
    };

    const nextEvent = getNextEvent();

    const getCountdown = (target: Date) => {
        const diff = target.getTime() - now.getTime();
        if (diff <= 0) return "00:00:00";
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="wrap">
            <nav>
                <Link to="/" className="logo">
                    <ChevronLeft size={24} />
                    <span>ইফতার খুঁজবেন?</span>
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 600 }}>
                    <MapPin size={16} /> ঢাকা, বাংলাদেশ
                </div>
            </nav>

            <section className="calendar-hero" style={{ textAlign: 'center', padding: '40px 20px', background: 'var(--cream)', borderRadius: '24px', marginBottom: '24px' }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    ঢাকা, বাংলাদেশ · {now.toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
                <div style={{ fontSize: '48px', fontWeight: 800, color: 'var(--ink)', fontFamily: 'DM Sans, sans-serif' }}>
                    {formatTime(now)}
                </div>
                {nextEvent && (
                    <div style={{ marginTop: '24px', padding: '24px', background: 'var(--white)', borderRadius: '20px', border: '1px solid var(--border)', boxShadow: '0 8px 30px rgba(0,0,0,0.04)' }}>
                        <div style={{ fontSize: '14px', color: 'var(--muted)', marginBottom: '4px' }}>{nextEvent.label}</div>
                        <div style={{ fontSize: '40px', fontWeight: 900, color: 'var(--primary)', fontVariantNumeric: 'tabular-nums' }}>
                            {getCountdown(nextEvent.time)}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '8px' }}>
                            Next {nextEvent.name} at {nextEvent.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                )}
            </section>

            <main className="main" style={{ paddingBottom: '40px' }}>
                <div className="section-head">
                    <div className="section-title">
                        <TypingHeading phrases={sarcasticTitles} />
                    </div>
                </div>
                <div className="calendar-table-container" style={{ overflowX: 'auto', background: 'var(--white)', borderRadius: '20px', border: '1px solid var(--border)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--cream)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '16px', fontSize: '13px' }}>রমজান</th>
                                <th style={{ padding: '16px', fontSize: '13px' }}>তারিখ</th>
                                <th style={{ padding: '16px', fontSize: '13px' }}>সেহরি শেষ</th>
                                <th style={{ padding: '16px', fontSize: '13px' }}>ইফতার</th>
                                <th style={{ padding: '16px', fontSize: '13px' }}>ফজর</th>
                                <th style={{ padding: '16px', fontSize: '13px' }}>এশা</th>
                            </tr>
                        </thead>
                        <tbody>
                            {RAMADAN_DATA_2026.map(d => (
                                <tr key={d.day} style={{
                                    borderBottom: '1px solid var(--border)',
                                    background: d.date === todayStr ? 'rgba(240, 90, 40, 0.05)' : 'transparent',
                                    fontWeight: d.date === todayStr ? 700 : 400
                                }}>
                                    <td style={{ padding: '14px 16px', fontSize: '14px' }}>{d.day.toString().padStart(2, '0')}</td>
                                    <td style={{ padding: '14px 16px', fontSize: '14px' }}>{new Date(d.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' })}</td>
                                    <td style={{ padding: '14px 16px', fontSize: '14px', color: 'var(--primary)' }}>{d.sehri}</td>
                                    <td style={{ padding: '14px 16px', fontSize: '14px', color: 'var(--primary)' }}>{d.maghrib}</td>
                                    <td style={{ padding: '14px 16px', fontSize: '14px' }}>{d.fajr}</td>
                                    <td style={{ padding: '14px 16px', fontSize: '14px' }}>{d.isha}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>

            <footer>
                <strong>"আগে আসলে আগে পাবেন, পরে আসলে পস্তাইবেন।"</strong><br /><br />
                IftarKothay — মানুষের কাছ থেকে মানুষের জন্য · কোনো অ্যাড নাই · লগইন লাগে না<br />
                Crafted by <strong>Rehan Aftab Utsho</strong> · IG: <a href="https://instagram.com/utshozxx" target="_blank" rel="noreferrer" style={{ color: 'inherit', fontWeight: 600 }}>@utshozxx</a><br />
                শেয়ার দিন: <strong>WhatsApp</strong> · <strong>Facebook</strong><br /><br />
                <span style={{ opacity: 0.7, fontStyle: 'italic', fontSize: '13px' }}>জা বেটা পড়তে বস</span>
            </footer>
        </div>
    );
};

export default CalendarPage;
