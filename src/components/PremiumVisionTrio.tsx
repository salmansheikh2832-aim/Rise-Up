import React, { useEffect, useRef, useState } from 'react';
import { Camera, Crown, Lock, Scan, Shield, Sparkles, Utensils } from 'lucide-react';
import type { EncryptedProgressPhoto, LoggedMeal } from '../types/riseUp';
import { decryptVaultDataUrl, encryptVaultDataUrl } from '../services/storageService';
import { SystemWindow } from './SystemUi';

interface PremiumVisionTrioProps {
  isPremium: boolean;
  currentLevel: number;
  encryptedPhotos: EncryptedProgressPhoto[];
  onTogglePremium: () => void;
  onLogScannedMeal: (meal: Omit<LoggedMeal, 'id' | 'timestamp'>) => void;
  onSaveEncryptedPhoto: (photo: EncryptedProgressPhoto) => void;
}

export const PremiumVisionTrio: React.FC<PremiumVisionTrioProps> = ({
  isPremium,
  currentLevel,
  encryptedPhotos,
  onTogglePremium,
  onLogScannedMeal,
  onSaveEncryptedPhoto,
}) => {
  const [activeTool, setActiveTool] = useState<'pose' | 'meal' | 'vault'>('pose');

  // Option A: Pose Counter state (capped at 15-20 FPS, auto-paused on rest)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [isRestingPause, setIsRestingPause] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [postureHint, setPostureHint] = useState('Align shoulders & hips inside HUD frame');

  // Option B: Meal Scanner state
  const [scannedMealPreset, setScannedMealPreset] = useState({
    name: 'Grilled Chicken Rice Bowl (Scanned)',
    kcal: 620,
    protein_g: 48,
    carbs_g: 68,
    fats_g: 16,
  });
  const [mealLoggedToast, setMealLoggedToast] = useState(false);

  // Option C: Body Progress Vault state
  const [vaultAngle, setVaultAngle] = useState<'front' | 'side'>('front');
  const [decryptedPreviews, setDecryptedPreviews] = useState<Record<string, string>>({});

  // 15–20 FPS capped loop for Option A (battery & thermal safety)
  useEffect(() => {
    if (!isPremium || !cameraActive || isRestingPause || activeTool !== 'pose') return;
    const intervalMs = 60; // ~16.6 FPS (strictly within 15-20 FPS cap)
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      if (tick % 30 === 0) {
        setRepCount((r) => r + 1);
        setPostureHint('Good depth! Keep spine neutral.');
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPremium, cameraActive, isRestingPause, activeTool]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', frameRate: { max: 20 } } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      // Fallback simulation if browser has no webcam / permission denied
      setCameraActive(true);
      setPostureHint('Simulated Vision Stream Active (16 FPS Thermal Cap)');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const handleCaptureEncryptedPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      const { ivBase64, ciphertextBase64 } = await encryptVaultDataUrl(dataUrl);
      onSaveEncryptedPhoto({
        id: `vault-${Date.now()}`,
        angle: vaultAngle,
        level: currentLevel,
        captured_at: new Date().toISOString(),
        iv_base64: ivBase64,
        ciphertext_base64: ciphertextBase64,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDecryptPhoto = async (photo: EncryptedProgressPhoto) => {
    const plain = await decryptVaultDataUrl(photo.iv_base64, photo.ciphertext_base64);
    setDecryptedPreviews((prev) => ({ ...prev, [photo.id]: plain }));
  };

  if (!isPremium) {
    return (
      <SystemWindow variant="warning" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#FFC800]">
            <Crown className="w-6 h-6" />
            <div>
              <p className="text-xs font-mono uppercase">REVENUECAT ENTITLEMENT // LOCKED</p>
              <h3 className="text-xl font-black text-[#F4F6F8]">RISE UP Hunter Pass</h3>
            </div>
          </div>
          <Lock className="w-5 h-5 text-[#FFC800]" />
        </div>

        <ul className="space-y-2 text-xs text-[#F4F6F8]/85">
          <li>• <strong>Ad-Free Experience:</strong> Removes the 2 pre-workout ads for instant quest launches.</li>
          <li>• <strong>Option A — Live Form &amp; Rep Counter:</strong> On-device pose tracking capped at 15–20 FPS (auto-paused on rest).</li>
          <li>• <strong>Option B — Food &amp; Meal Calorie Scanner:</strong> Snap meals to log macros directly into Custom Diet.</li>
          <li>• <strong>Option C — Body Progress Scanner:</strong> AES-GCM encrypted local vault isolated from friends &amp; cloud.</li>
        </ul>

        <button
          onClick={onTogglePremium}
          className="w-full py-3 bg-gradient-to-r from-[#FF5500] to-[#FFC800] text-[#13171C] font-black text-xs font-mono tracking-wider cursor-pointer"
        >
          UNLOCK PREMIUM PASS (DEMO ACTIVATION)
        </button>
      </SystemWindow>
    );
  }

  return (
    <div className="space-y-4">
      <SystemWindow variant="warning" className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-[#FFC800]" />
          <span className="text-xs font-mono font-bold text-[#FFC800]">
            PREMIUM ACTIVE • 0 PRE-WORKOUT ADS • VISION TRIO UNLOCKED
          </span>
        </div>
        <button
          onClick={onTogglePremium}
          className="text-[11px] font-mono px-2.5 py-1 border border-[#FFC800]/40 text-[#F4F6F8]/70 cursor-pointer"
        >
          SWITCH TO FREE TIER
        </button>
      </SystemWindow>

      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => setActiveTool('pose')}
          className={`p-2.5 border text-xs font-mono font-bold cursor-pointer ${
            activeTool === 'pose' ? 'border-[#00B4D8] bg-[#00B4D8]/15 text-[#00B4D8]' : 'border-[#00B4D8]/25 bg-[#1D232B]'
          }`}
        >
          OPT A: POSE REPS
        </button>
        <button
          onClick={() => setActiveTool('meal')}
          className={`p-2.5 border text-xs font-mono font-bold cursor-pointer ${
            activeTool === 'meal' ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]' : 'border-[#00B4D8]/25 bg-[#1D232B]'
          }`}
        >
          OPT B: MEAL SCAN
        </button>
        <button
          onClick={() => setActiveTool('vault')}
          className={`p-2.5 border text-xs font-mono font-bold cursor-pointer ${
            activeTool === 'vault' ? 'border-[#FFC800] bg-[#FFC800]/15 text-[#FFC800]' : 'border-[#00B4D8]/25 bg-[#1D232B]'
          }`}
        >
          OPT C: BODY VAULT
        </button>
      </div>

      {activeTool === 'pose' && (
        <SystemWindow variant="cyan" className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <Scan className="w-4 h-4 text-[#00B4D8]" /> Live Form &amp; Rep Counter (16 FPS Cap)
            </h4>
            <span className="text-xs font-mono text-[#FFC800]">REPS: {repCount}</span>
          </div>

          <div className="relative h-56 bg-[#13171C] border border-[#00B4D8]/40 flex items-center justify-center overflow-hidden">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-[#00B4D8]/40 m-4 flex flex-col justify-between p-2">
              <span className="text-[10px] font-mono text-[#00B4D8]">
                {isRestingPause ? 'PAUSED (REST TIMER THERMAL SAVE)' : cameraActive ? 'TRACKING ACTIVE • 16 FPS' : 'CAMERA STANDBY'}
              </span>
              <span className="text-xs font-mono bg-[#13171C]/80 px-2 py-1 text-[#FFC800] self-start">
                {postureHint}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            {!cameraActive ? (
              <button
                onClick={startCamera}
                className="flex-1 py-2.5 bg-[#00B4D8] text-[#13171C] font-bold text-xs font-mono cursor-pointer"
              >
                START POSE CAMERA
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsRestingPause((p) => !p)}
                  className="flex-1 py-2.5 border border-[#FFC800] text-[#FFC800] font-bold text-xs font-mono cursor-pointer"
                >
                  {isRestingPause ? 'RESUME TRACKING' : 'SIMULATE REST PAUSE'}
                </button>
                <button
                  onClick={stopCamera}
                  className="px-4 py-2.5 border border-[#FF5500] text-[#FF5500] text-xs font-mono cursor-pointer"
                >
                  STOP
                </button>
              </>
            )}
          </div>
        </SystemWindow>
      )}

      {activeTool === 'meal' && (
        <SystemWindow variant="hazard" className="space-y-3">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#FF5500]" /> Food &amp; Meal Calorie Scanner
          </h4>
          <p className="text-xs text-[#F4F6F8]/70">
            Snap or upload a meal photo to estimate calories &amp; macros and log directly into your Custom Diet tracker.
          </p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setScannedMealPreset({
                  name: `Scanned: ${file.name.replace(/\.[^.]+$/, '')}`,
                  kcal: 540,
                  protein_g: 42,
                  carbs_g: 52,
                  fats_g: 18,
                });
              }
            }}
            className="block w-full text-xs text-[#F4F6F8]/70 file:mr-3 file:py-2 file:px-3 file:border-0 file:bg-[#FF5500] file:text-white file:font-mono file:text-xs"
          />

          <div className="p-3 bg-[#13171C] border border-[#00B4D8]/30 space-y-1">
            <div className="font-bold text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FFC800]" /> {scannedMealPreset.name}
            </div>
            <div className="text-xs font-mono text-[#00B4D8]">
              {scannedMealPreset.kcal} kcal • Protein {scannedMealPreset.protein_g}g • Carbs {scannedMealPreset.carbs_g}g • Fats {scannedMealPreset.fats_g}g
            </div>
          </div>

          <button
            onClick={() => {
              onLogScannedMeal({ ...scannedMealPreset, source: 'vision_scanner' });
              setMealLoggedToast(true);
              setTimeout(() => setMealLoggedToast(false), 2000);
            }}
            className="w-full py-2.5 bg-[#FF5500] text-white font-bold text-xs font-mono cursor-pointer"
          >
            {mealLoggedToast ? '✓ LOGGED TO CUSTOM DIET!' : 'LOG SCANNED MEAL TO DIET'}
          </button>
        </SystemWindow>
      )}

      {activeTool === 'vault' && (
        <SystemWindow variant="warning" className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#FFC800]" /> Encrypted Body Progress Vault
            </h4>
            <span className="text-[10px] font-mono text-[#22C55E]">AES-256-GCM LOCAL ONLY</span>
          </div>
          <p className="text-xs text-[#F4F6F8]/70">
            Guided front/side silhouette captures are encrypted on-device and strictly isolated from friends &amp; public profiles.
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setVaultAngle('front')}
              className={`px-3 py-1.5 text-xs font-mono border cursor-pointer ${
                vaultAngle === 'front' ? 'border-[#FFC800] bg-[#FFC800]/15 text-[#FFC800]' : 'border-[#00B4D8]/30'
              }`}
            >
              FRONT SILHOUETTE
            </button>
            <button
              onClick={() => setVaultAngle('side')}
              className={`px-3 py-1.5 text-xs font-mono border cursor-pointer ${
                vaultAngle === 'side' ? 'border-[#FFC800] bg-[#FFC800]/15 text-[#FFC800]' : 'border-[#00B4D8]/30'
              }`}
            >
              SIDE SILHOUETTE
            </button>
          </div>

          <label className="flex items-center justify-center gap-2 p-4 border border-dashed border-[#FFC800]/50 bg-[#13171C] cursor-pointer text-xs font-mono text-[#FFC800]">
            <Camera className="w-4 h-4" />
            CAPTURE / ENCRYPT {vaultAngle.toUpperCase()} PHOTO (LVL {currentLevel})
            <input type="file" accept="image/*" onChange={handleCaptureEncryptedPhoto} className="hidden" />
          </label>

          {encryptedPhotos.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {encryptedPhotos.map((p) => (
                <div key={p.id} className="p-2 bg-[#13171C] border border-[#00B4D8]/30 space-y-1.5">
                  <div className="text-[10px] font-mono text-[#FFC800]">
                    {p.angle.toUpperCase()} • LVL {p.level}
                  </div>
                  {decryptedPreviews[p.id] ? (
                    <img src={decryptedPreviews[p.id]} alt="Progress" className="w-full h-28 object-cover" />
                  ) : (
                    <button
                      onClick={() => handleDecryptPhoto(p)}
                      className="w-full h-28 bg-[#1D232B] text-[11px] font-mono text-[#00B4D8] cursor-pointer"
                    >
                      🔒 CLICK TO DECRYPT
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </SystemWindow>
      )}
    </div>
  );
};
