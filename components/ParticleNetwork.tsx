import React from 'react';

export const ParticleNetwork: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* Animated background particles */}
      <div className="particles-container">
        {[...Array(65)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 14}s`,
              animationDuration: `${14 + Math.random() * 14}s`,
            }}
          />
        ))}
      </div>

      <style>{`
        .particles-container {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        
        .particle {
          position: absolute;
          width: 3px;
          height: 3px;
          background: rgba(59, 130, 246, 0.6);
          border-radius: 50%;
          animation: float linear infinite;
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.3);
        }
        
        @keyframes float {
          0% {
            transform: translateY(0) translateX(0) scale(1);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-100vh) translateX(50px) scale(0.5);
            opacity: 0;
          }
        }
        
        .particle:nth-child(2n) {
          animation-direction: reverse;
        }
        
        .particle:nth-child(3n) {
          background: rgba(96, 165, 250, 0.5);
        }
        
        .particle:nth-child(4n) {
          width: 2px;
          height: 2px;
        }
        
        .particle:nth-child(5n) {
          width: 4px;
          height: 4px;
        }
      `}</style>
    </div>
  );
};
