import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  volume: number; // 0 to 1
  isActive: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ volume, isActive }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let currentRadius = 0;
    
    // Gradient animation state
    let gradientOffset = 0;

    const render = () => {
      // Use client dimensions to handle high DPI screens properly if needed, but here simple clear works
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      // Responsive base radius
      const baseRadius = canvas.width * 0.2; // 20% of canvas width
      let targetRadius = baseRadius;
      
      if (isActive) {
          // Amplify volume for visual effect with a cap
          targetRadius = baseRadius + Math.min(volume * 200, 100); 
      } else {
          // Subtle breathing idle state
          targetRadius = baseRadius + Math.sin(Date.now() * 0.0015) * 4;
      }

      // Smooth transition (Spring-like)
      currentRadius += (targetRadius - currentRadius) * 0.1;

      // Dynamic Gradient
      gradientOffset += 0.01;
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, currentRadius * 1.8);
      
      if (isActive) {
        // Active: Bright Teal/Emerald/White
        gradient.addColorStop(0, '#ffffff'); // Center Core
        gradient.addColorStop(0.3, '#34d399'); // Emerald 400
        gradient.addColorStop(0.7, '#059669'); // Emerald 600
        gradient.addColorStop(1, 'rgba(5, 150, 105, 0)'); // Fade out
      } else {
        // Idle: Dim Teal/Blue
        gradient.addColorStop(0, '#ccfbf1'); 
        gradient.addColorStop(0.4, 'rgba(45, 212, 191, 0.5)'); // Teal 400
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }

      // Draw Main Orb Glow
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, currentRadius * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Draw Solid Core (The "Planet")
      const coreGradient = ctx.createLinearGradient(
          centerX - currentRadius, centerY - currentRadius,
          centerX + currentRadius, centerY + currentRadius
      );
      if (isActive) {
          coreGradient.addColorStop(0, '#6ee7b7');
          coreGradient.addColorStop(1, '#047857');
      } else {
          coreGradient.addColorStop(0, '#99f6e4');
          coreGradient.addColorStop(1, '#115e59');
      }
      
      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, currentRadius * 0.8, 0, Math.PI * 2);
      ctx.fill();

      // Draw Ring / Ripple effect
      if (isActive && volume > 0.02) {
         ctx.lineWidth = 1.5;
         ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(volume * 2, 0.5)})`;
         ctx.beginPath();
         ctx.arc(centerX, centerY, currentRadius * 1.2, 0, Math.PI * 2);
         ctx.stroke();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, [volume, isActive]);

  return (
    <div className="relative flex items-center justify-center w-full">
        <canvas 
        ref={canvasRef} 
        width={400} 
        height={400} 
        className="w-[280px] h-[280px] md:w-[350px] md:h-[350px] max-w-full"
        />
        {/* Ambient Back Glow */}
        <div className={`absolute pointer-events-none transition-all duration-1000 ${isActive ? 'opacity-40 scale-125' : 'opacity-10 scale-100'}`}>
            <div className="w-48 h-48 md:w-56 md:h-56 bg-teal-400 rounded-full blur-[80px]"></div>
        </div>
    </div>
  );
};

export default Visualizer;