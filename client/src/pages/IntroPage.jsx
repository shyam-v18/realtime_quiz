import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Intro.css';

export default function IntroPage() {
    const navigate = useNavigate();
    const bgmRef = useRef(null);

    const [started, setStarted] = useState(false);
    const [soundOn, setSoundOn] = useState(true);
    const [activeScene, setActiveScene] = useState(-1);
    const [letterboxIn, setLetterboxIn] = useState(false);

    // Generate dust particles
    const [dust, setDust] = useState([]);
    useEffect(() => {
        const particles = Array.from({ length: 32 }).map(() => ({
            left: `${Math.random() * 100}%`,
            size: `${Math.random() * 2.4 + 1}px`,
            duration: `${10 + Math.random() * 14}s`,
            delay: `${Math.random() * 12}s`,
            opacity: 0.3 + Math.random() * 0.5
        }));
        setDust(particles);
    }, []);

    const toggleSound = (e) => {
        if (e) e.stopPropagation();
        const newState = !soundOn;
        setSoundOn(newState);
        if (bgmRef.current) {
            bgmRef.current.volume = newState ? 0.65 : 0;
            if (newState) bgmRef.current.play().catch(() => { });
            else bgmRef.current.pause();
        }
    };

    const begin = async () => {
        if (started) return;
        setStarted(true);

        if (bgmRef.current) {
            bgmRef.current.volume = soundOn ? 0.65 : 0;
            bgmRef.current.play().catch(() => { });
        }

        // Start cinematic sequence
        setLetterboxIn(true);
        await new Promise(r => setTimeout(r, 600));

        setActiveScene(0); // DSC Presents
        await new Promise(r => setTimeout(r, 5500));

        setActiveScene(1); // Feud of the Seven Seas
        await new Promise(r => setTimeout(r, 6000));

        setActiveScene(2); // Thank You
        await new Promise(r => setTimeout(r, 5500));

        setActiveScene(3); // All the Best
        await new Promise(r => setTimeout(r, 5000));

        setActiveScene(4); // Let's Enjoy the Game

        // Once the final scene plays out, redirect to the Login Page
        setTimeout(() => {
            navigate('/login');
        }, 6000);
    };

    return (
        <div className="intro-wrapper">
            <div className="stage">

                {/* SCENE 1 — DSC PRESENTS */}
                <section className={`scene ${activeScene === 0 ? 'active' : ''}`}>
                    <div className="scene-bg-rotator">
                        <div className="scene-bg" style={{ backgroundImage: "url('/bg2.jpeg')" }}></div>
                    </div>
                    <div className="scene-overlay"></div>
                    <div className="scene-content">
                        <h1 className="title-main">DSC</h1>
                        <p className="title-sub">PRESENTS</p>
                    </div>
                </section>

                {/* SCENE 2 — FEUD OF THE SEVEN SEAS */}
                <section className={`scene ${activeScene === 1 ? 'active' : ''}`}>
                    <div className="scene-bg-rotator">
                        <div className="scene-bg" style={{ backgroundImage: "url('/bg1.jpeg')" }}></div>
                    </div>
                    <div className="scene-overlay"></div>
                    <div className="scene-content">
                        <h2 className="title-line feud-top">FEUD OF</h2>
                        <h2 className="title-line feud-main">THE SEVEN SEAS</h2>
                        <div className="divider">✦</div>
                    </div>
                </section>

                {/* SCENE 3 — THANK YOU */}
                <section className={`scene ${activeScene === 2 ? 'active' : ''}`}>
                    <div className="scene-bg-rotator">
                        <div className="scene-bg" style={{ backgroundImage: "url('/bg3.jpeg')" }}></div>
                    </div>
                    <div className="scene-overlay"></div>
                    <div className="scene-content">
                        <h2 className="title-line thank">THANK YOU</h2>
                        <p className="title-line thank-2">for coming to this event</p>
                        <div className="divider">✦</div>
                    </div>
                </section>

                {/* SCENE 4 — ALL THE BEST */}
                <section className={`scene ${activeScene === 3 ? 'active' : ''}`}>
                    <div className="scene-bg-rotator">
                        <div className="scene-bg" style={{ backgroundImage: "url('/bg2.jpeg')" }}></div>
                    </div>
                    <div className="scene-overlay"></div>
                    <div className="scene-content">
                        <h2 className="title-line best">ALL THE BEST</h2>
                        <div className="divider">✦</div>
                    </div>
                </section>

                {/* SCENE 5 — LET'S ENJOY THE GAME */}
                <section className={`scene ${activeScene === 4 ? 'active' : ''}`}>
                    <div className="scene-bg-rotator">
                        <div className="scene-bg" style={{ backgroundImage: "url('/bg1.jpeg')" }}></div>
                    </div>
                    <div className="scene-overlay"></div>
                    <div className="scene-content">
                        <h2 className="title-line enjoy">LET'S ENJOY</h2>
                        <h2 className="title-line enjoy-2">THE GAME</h2>
                        <div className="divider">✦</div>
                    </div>
                </section>

                <div className="dust">
                    {dust.map((p, i) => (
                        <span key={i} style={{ left: p.left, width: p.size, height: p.size, animationDuration: p.duration, animationDelay: p.delay, opacity: p.opacity }} />
                    ))}
                </div>
                <div className="vignette"></div>
                <div className="flash"></div>
                <div className={`letterbox top ${letterboxIn ? 'in' : ''}`}></div>
                <div className={`letterbox bottom ${letterboxIn ? 'in' : ''}`}></div>

                <button className={`ctrl-sound ${started ? 'show' : ''} ${!soundOn ? 'paused' : ''}`} onClick={toggleSound}>
                    <span className="snd-icon">{soundOn ? '♪' : '✕'}</span>
                    <span className="snd-label">{soundOn ? 'MUSIC ON' : 'MUSIC OFF'}</span>
                </button>

                {/* START SCREEN */}
                <div className={`start-screen ${started ? 'hidden' : ''}`} onClick={begin}>
                    <div className="start-bg-rotator">
                        <div className="start-bg"></div>
                    </div>
                    <div className="start-fog"></div>
                    <div className="start-vignette"></div>
                    <div className="start-grain"></div>

                    <svg className="start-ship" viewBox="0 0 1400 340" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
                        <g fill="#02040a">
                            <path d="M140 240 Q 700 340 1260 240 L 1210 300 Q 700 380 190 300 Z" />
                            <path d="M140 240 L 118 184 L 250 172 L 272 234 Z" />
                            <path d="M1260 240 L 1330 172 L 1342 178 L 1284 258 Z" />
                            <rect x="1060" y="88" width="5" height="152" />
                            <rect x="700" y="30" width="6" height="210" />
                            <rect x="400" y="100" width="5" height="140" />
                            <path d="M690 52 Q 840 76 852 180 Q 808 198 690 194 Z" />
                            <path d="M690 212 Q 840 232 852 306 Q 808 324 690 320 Z" />
                            <path d="M1052 102 Q 1150 120 1158 190 Q 1120 202 1052 200 Z" />
                            <path d="M392 114 Q 480 128 488 200 Q 452 212 392 210 Z" />
                            <path d="M706 30 L 812 54 L 706 78 Z" />
                        </g>
                    </svg>

                    <div className="emblem">
                        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <radialGradient id="g1" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stopColor="#e8c87a" stopOpacity="0.25" />
                                    <stop offset="100%" stopColor="#000" stopOpacity="0" />
                                </radialGradient>
                            </defs>
                            <circle cx="100" cy="100" r="96" fill="url(#g1)" stroke="#d4a04a" strokeWidth="1.5" />
                            <circle cx="100" cy="100" r="78" fill="none" stroke="#d4a04a" strokeWidth="1" opacity="0.6" />
                            <circle cx="100" cy="100" r="38" fill="none" stroke="#d4a04a" strokeWidth="1" opacity="0.5" />
                            <g stroke="#d4a04a" strokeWidth="1.2" opacity="0.8">
                                <line x1="100" y1="8" x2="100" y2="30" />
                                <line x1="100" y1="170" x2="100" y2="192" />
                                <line x1="8" y1="100" x2="30" y2="100" />
                                <line x1="170" y1="100" x2="192" y2="100" />
                                <line x1="35" y1="35" x2="52" y2="52" />
                                <line x1="148" y1="148" x2="165" y2="165" />
                                <line x1="165" y1="35" x2="148" y2="52" />
                                <line x1="52" y1="148" x2="35" y2="165" />
                            </g>
                            <path d="M100 52 L108 92 L148 100 L108 108 L100 148 L92 108 L52 100 L92 92 Z" fill="#e8c87a" opacity="0.9" />
                            <circle cx="100" cy="100" r="6" fill="#f5d98f" />
                            <text x="100" y="24" textAnchor="middle" fill="#e8c87a" fontSize="9" fontFamily="Cinzel, serif" letterSpacing="2">N</text>
                            <text x="100" y="188" textAnchor="middle" fill="#e8c87a" fontSize="9" fontFamily="Cinzel, serif" letterSpacing="2">S</text>
                            <text x="14" y="104" textAnchor="middle" fill="#e8c87a" fontSize="9" fontFamily="Cinzel, serif" letterSpacing="2">W</text>
                            <text x="186" y="104" textAnchor="middle" fill="#e8c87a" fontSize="9" fontFamily="Cinzel, serif" letterSpacing="2">E</text>
                        </svg>
                    </div>

                    <div className="start-eyebrow">A CINEMATIC VOYAGE</div>
                    <h1 className="start-title">DSC</h1>
                    <p className="start-sub">Presents · Feud of the Seven Seas</p>

                    <button type="button" className="enter-btn">
                        ENTER THE EVENT
                        <span className="arrow">→</span>
                    </button>

                    <p className="start-hint">Click to begin the voyage</p>
                </div>
            </div>

            <audio ref={bgmRef} loop>
                <source src="http://ngamer.speedrunwiki.com/MovieThemes/06%20-%20PotC%20-%20He%27s%20A%20Pirate.mp3" type="audio/mpeg" />
                <source src="https://ia800905.us.archive.org/15/items/HeAPirate/He%27s%20A%20Pirate.mp3" type="audio/mpeg" />
            </audio>
        </div>
    );
}